import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { isAxiosError } from 'axios';
import { api } from '../api';
import type { CreateDictFormDto } from '../api/Api';
import type { ArchaismDictDetail, ArchaismDictFeed, ArchaismDictListItem } from '../modules/types';
import { getMockArchaismDictFeed, getMockArchaismDicts } from '../modules/mockApi';
import type { RootState } from '.';
import { IS_PAGES } from '../Routes';

interface ArchaismDictsState {
  startDate: string;
  list: ArchaismDictListItem[];
  listLoading: boolean;
  feed: ArchaismDictFeed | null;
  feedLoading: boolean;
  draft: ArchaismDictDetail | null;
  draftLoading: boolean;
  saving: boolean;
  isMock: boolean;
  error: string | null;
}

const initialState: ArchaismDictsState = {
  startDate: '',
  list: [],
  listLoading: false,
  feed: null,
  feedLoading: false,
  draft: null,
  draftLoading: false,
  saving: false,
  isMock: false,
  error: null,
};

const USE_MOCK = 'USE_MOCK';

const errorText = (e: unknown, fallback: string): string => {
  if (isAxiosError(e)) {
    const message = (e.response?.data as { message?: string | string[] } | undefined)?.message;
    if (Array.isArray(message)) return message.join('; ');
    if (message) return message;
  }
  return fallback;
};

const isServiceDown = (e: unknown) =>
  isAxiosError(e) && (!e.response || e.response.status >= 500);


const rejectToMock = (e: unknown, getState: () => unknown, fallback: string) =>
  isServiceDown(e) && !(getState() as RootState).user.isAuthenticated ? USE_MOCK : errorText(e, fallback);

export const fetchArchaismDicts = createAsyncThunk(
  'archaismDicts/fetchArchaismDicts',
  async (_, { getState, rejectWithValue }) => {
    const { startDate } = (getState() as RootState).archaismDicts;
    if (IS_PAGES) return rejectWithValue(USE_MOCK); // GitHub Pages работает только с mock
    try {
      const { data } = await api.dicts.list(startDate ? { startDate } : {});
      return data;
    } catch (e) {
      return rejectWithValue(rejectToMock(e, getState, 'Не удалось загрузить словари'));
    }
  },
);

export const fetchArchaismDictFeed = createAsyncThunk(
  'archaismDicts/fetchArchaismDictFeed',
  async ({ id, next = false }: { id: number; next?: boolean }, { getState, rejectWithValue }) => {
    if (IS_PAGES) return rejectWithValue(USE_MOCK); // GitHub Pages работает только с mock
    try {
      const { data } = await api.dicts.feed({ id, next });
      return data;
    } catch (e) {
      return rejectWithValue(rejectToMock(e, getState, 'Словарь не найден'));
    }
  },
);

export const fetchArchaismDictDraft = createAsyncThunk(
  'archaismDicts/fetchArchaismDictDraft',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.dicts.draft();
      return data;
    } catch (e) {
      if (isAxiosError(e) && e.response?.status === 404) return null;
      return rejectWithValue(errorText(e, 'Не удалось загрузить черновик'));
    }
  },
);

export const createArchaismDictDraft = createAsyncThunk(
  'archaismDicts/createArchaismDictDraft',
  async ({ title, image, video }: { title: string; image?: File; video?: File }, { rejectWithValue }) => {
    try {
      const form = { title, ...(image ? { image } : {}), ...(video ? { video } : {}) };
      const { data } = await api.dicts.create(form as CreateDictFormDto);
      return data;
    } catch (e) {
      return rejectWithValue(errorText(e, 'Не удалось создать черновик'));
    }
  },
);

export const publishArchaismDict = createAsyncThunk(
  'archaismDicts/publishArchaismDict',
  async (
    { id, ...body }: { id: number; title: string; description?: string; startDate?: string; endDate?: string },
    { rejectWithValue },
  ) => {
    try {
      const { data } = await api.dicts.publish(id, body);
      return data;
    } catch (e) {
      return rejectWithValue(errorText(e, 'Не удалось опубликовать словарь'));
    }
  },
);

export const deleteArchaismDict = createAsyncThunk(
  'archaismDicts/deleteArchaismDict',
  async (id: number, { rejectWithValue }) => {
    try {
      const { data } = await api.dicts.remove(id);
      return data;
    } catch (e) {
      return rejectWithValue(errorText(e, 'Не удалось удалить словарь'));
    }
  },
);

export const likeArchaismDict = createAsyncThunk(
  'archaismDicts/likeArchaismDict',
  async ({ id, like }: { id: number; like: 0 | 1 }, { rejectWithValue }) => {
    try {
      const { data } = await api.dicts.like(id, { like });
      return data;
    } catch (e) {
      return rejectWithValue(errorText(e, 'Не удалось поставить лайк'));
    }
  },
);

const archaismDictsSlice = createSlice({
  name: 'archaismDicts',
  initialState,
  reducers: {
    setStartDate(state, action: PayloadAction<string>) {
      state.startDate = action.payload;
    },
    resetFilter(state) {
      state.startDate = '';
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchArchaismDicts.pending, (state) => {
        state.listLoading = true;
        state.error = null;
      })
      .addCase(fetchArchaismDicts.fulfilled, (state, action) => {
        state.listLoading = false;
        state.list = action.payload;
        state.isMock = false;
      })
      .addCase(fetchArchaismDicts.rejected, (state, action) => {
        state.listLoading = false;
        if (action.payload === USE_MOCK) {
          state.list = getMockArchaismDicts(state.startDate || undefined);
          state.isMock = true;
        } else {
          state.list = [];
          state.error = action.payload as string;
        }
      })

      .addCase(fetchArchaismDictFeed.pending, (state) => {
        state.feedLoading = true;
        state.error = null;
      })
      .addCase(fetchArchaismDictFeed.fulfilled, (state, action) => {
        state.feedLoading = false;
        state.feed = action.payload;
        state.isMock = false;
      })
      .addCase(fetchArchaismDictFeed.rejected, (state, action) => {
        state.feedLoading = false;
        if (action.payload === USE_MOCK) {
          const { id, next } = action.meta.arg;
          state.feed = getMockArchaismDictFeed(id, next);
          state.isMock = true;
        } else {
          state.feed = null;
          state.error = action.payload as string;
        }
      })

      .addCase(fetchArchaismDictDraft.pending, (state) => {
        state.draftLoading = true;
        state.draft = null;
        state.error = null;
      })
      .addCase(fetchArchaismDictDraft.fulfilled, (state, action) => {
        state.draftLoading = false;
        state.draft = action.payload;
      })
      .addCase(fetchArchaismDictDraft.rejected, (state, action) => {
        state.draftLoading = false;
        state.error = action.payload as string;
      })

      .addCase(createArchaismDictDraft.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(createArchaismDictDraft.fulfilled, (state, action) => {
        state.saving = false;
        state.draft = action.payload;
      })
      .addCase(createArchaismDictDraft.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload as string;
      })

      .addCase(publishArchaismDict.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(publishArchaismDict.fulfilled, (state) => {
        state.saving = false;
        state.draft = null;
      })
      .addCase(publishArchaismDict.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload as string;
      })

      .addCase(deleteArchaismDict.fulfilled, (state, action) => {
        state.list = state.list.filter((d) => d.id !== action.payload.id);
      })
      .addCase(deleteArchaismDict.rejected, (state, action) => {
        state.error = action.payload as string;
      })

      .addCase(likeArchaismDict.fulfilled, (state, action) => {
        const { dictId, liked, likesCount } = action.payload;
        if (state.feed?.id === dictId) {
          state.feed.liked = liked;
          state.feed.likesCount = likesCount;
        }
        const item = state.list.find((d) => d.id === dictId);
        if (item) item.likesCount = likesCount;
      })
      .addCase(likeArchaismDict.rejected, (state, action) => {
        state.error = action.payload as string;
      });
  },
});

export const { setStartDate, resetFilter, clearError } = archaismDictsSlice.actions;
export default archaismDictsSlice.reducer;
