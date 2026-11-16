import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

interface UserState {
  username: string;
  isAuthenticated: boolean;
}

const initialState: UserState = {
  username: '',
  isAuthenticated: false,
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setUser(state, action: PayloadAction<string>) {
      state.username = action.payload;
      state.isAuthenticated = true;
    },
    resetUser() {
      return initialState;
    },
  },
});

export const { setUser, resetUser } = userSlice.actions;
export default userSlice.reducer;
