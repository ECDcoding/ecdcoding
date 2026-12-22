import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";

import { isLang, type Lang } from "./lessons";

const KEY = "ecdcoding.language";
let current: Lang = "en";
const listeners = new Set<() => void>();

void AsyncStorage.getItem(KEY).then((saved) => {
  if (isLang(saved) && saved !== current) {
    current = saved;
    listeners.forEach((listener) => listener());
  }
});

export function setLanguage(next: Lang) {
  if (next === current) return;
  current = next;
  listeners.forEach((listener) => listener());
  void AsyncStorage.setItem(KEY, next);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** The language the lessons are read in; remembered on the phone. */
export function useLanguage(): Lang {
  return useSyncExternalStore(subscribe, () => current, () => current);
}
