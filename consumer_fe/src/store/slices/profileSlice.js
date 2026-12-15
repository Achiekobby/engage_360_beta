import { createSlice } from '@reduxjs/toolkit';
import { logout } from './authSlice';

// Only fields the user has edited are stored; everything else falls back to the signed-in
// company (see useBusinessProfile). Replace with an API-backed query once the endpoint exists.
const initialState = {
  edits: {},
};

const profileSlice = createSlice({
  name: 'profile',
  initialState,
  reducers: {
    updateProfile: (state, action) => {
      state.edits = { ...state.edits, ...action.payload };
    },
  },
  extraReducers: (builder) => {
    builder.addCase(logout, () => ({ ...initialState }));
  },
});

export const { updateProfile } = profileSlice.actions;
export default profileSlice.reducer;
