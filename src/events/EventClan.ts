import { createContext } from "react";
import type { Clan } from "../community/account";
export const EventClan = createContext<Clan | undefined>(undefined);
