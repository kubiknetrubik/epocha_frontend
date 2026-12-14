import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { isAxiosError } from 'axios';
import { api } from '../api';
import type { CreateDictFormDto } from '../api/Api';
import type { ArchaismDictDetail, ArchaismDictFeed, ArchaismDictListItem } from '../modules/types';
import { getMockArchaismDictFeed, getMockArchaismDicts } from '../modules/mockApi';
import type { RootState } from '.';
import { IS_PAGES } from '../Routes';

export const PAGE_SIZE = 12;

interface ArchaismDictsState {
  startDate: string;
  list: ArchaismDictListItem[];
  listLoading: boolean;
  page: number;
  total: number;
  totalPages: number;
  timeMs: number | null;
  feedReady: boolean;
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
  page: 1,
  total: 0,
  totalPages: 0,
  timeMs: null,
  feedReady: false,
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
    const { startDate, page } = (getState() as RootState).archaismDicts;
    if (IS_PAGES) return rejectWithValue(USE_MOCK); // GitHub Pages работает только с mock
    try {
      const { data } = await api.dicts.list({ ...(startDate ? { startDate } : {}), page, limit: PAGE_SIZE });
      return data;
    } catch (e) {
      return rejectWithValue(rejectToMock(e, getState, 'Не удалось загрузить словари'));
    }
  },
);

export const initFeed = createAsyncThunk('archaismDicts/initFeed', async (_, { rejectWithValue }) => {
  if (IS_PAGES) return rejectWithValue(USE_MOCK);
  try {
    const { data } = await api.dicts.feed({});
    return data;
  } catch {
    return rejectWithValue(USE_MOCK);
  }
});

export const fetchArchaismDictFeed = createAsyncThunk(
  'archaismDicts/fetchArchaismDictFeed',
  async ({ id, next = false }: { id?: number; next?: boolean }, { getState, rejectWithValue }) => {
    if (IS_PAGES) return rejectWithValue(USE_MOCK); // GitHub Pages работает только с mock
    try {
      const { data } = await api.dicts.feed({ ...(id ? { id } : {}), next });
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
      state.page = 1;
    },
    setPage(state, action: PayloadAction<number>) {
      state.page = action.payload;
    },
    resetFilter(state) {
      state.startDate = '';
      state.page = 1;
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
        state.list = action.payload.data;
        state.total = action.payload.total;
        state.totalPages = Math.ceil(action.payload.total / PAGE_SIZE);
        state.timeMs = action.payload.timeMs;
        state.isMock = false;
      })
      .addCase(fetchArchaismDicts.rejected, (state, action) => {
        state.listLoading = false;
        state.timeMs = null;
        if (action.payload === USE_MOCK) {
          const all = getMockArchaismDicts(state.startDate || undefined);
          state.list = all.slice((state.page - 1) * PAGE_SIZE, state.page * PAGE_SIZE);
          state.total = all.length;
          state.totalPages = Math.ceil(all.length / PAGE_SIZE);
          state.isMock = true;
        } else {
          state.list = [];
          state.total = 0;
          state.totalPages = 0;
          state.error = action.payload as string;
        }
      })

      .addCase(initFeed.fulfilled, (state) => {
        state.feedReady = true;
      })
      .addCase(initFeed.rejected, (state) => {
        state.feedReady = true;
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
        state.total = Math.max(0, state.total - 1);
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

export const { setStartDate, setPage, resetFilter, clearError } = archaismDictsSlice.actions;
export default archaismDictsSlice.reducer;
