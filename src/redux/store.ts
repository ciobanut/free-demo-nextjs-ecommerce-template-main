import { configureStore } from "@reduxjs/toolkit";

import quickViewReducer from "./features/quickView-slice";
import cartReducer, { CART_STORAGE_KEY } from "./features/cart-slice";
import wishlistReducer from "./features/wishlist-slice";
import productDetailsReducer from "./features/product-details";
import debugReducer from "./features/debug-slice";
import recentlyViewedReducer from "./features/recently-viewed-slice";

import { TypedUseSelectorHook, useSelector, useDispatch } from "react-redux";

export const store = configureStore({
  reducer: {
    quickViewReducer,
    cartReducer,
    wishlistReducer,
    productDetailsReducer,
    debugReducer,
    recentlyViewedReducer,
  },
});

if (typeof window !== "undefined") {
  let lastItems = store.getState().cartReducer.items;
  store.subscribe(() => {
    const { items } = store.getState().cartReducer;
    if (items === lastItems) return;
    lastItems = items;
    try {
      sessionStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore
    }
  });
}

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
export const useAppDispatch: () => AppDispatch = useDispatch;
