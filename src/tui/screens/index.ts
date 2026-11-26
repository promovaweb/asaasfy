/**
 * TUI screen registry, in tab order.
 * To add a tab: create `screens/<id>.ts` and append it here.
 */
import { aboutScreen } from "./about.ts";
import { overviewScreen } from "./overview.ts";
import { settingsScreen } from "./settings.ts";
import { credentialsScreen } from "./credentials.ts";
import { docsScreen } from "./docs.ts";
import type { Screen } from "../screen.ts";

import { createHome } from "./home.ts";
import { createAccount } from "./account.ts";
import { createAccounts } from "./accounts.ts";
import { createCustomers } from "./customers.ts";
import { createPayments } from "./payments.ts";
import { createExplorer } from "./explorer.ts";

/** Create the Asaas screens with state owned by one mounted application. */
export const createDomainScreens = () => [createHome(),createAccount(),createAccounts(),createPayments(),createCustomers(),createExplorer()];

export const screens: readonly Screen[] = [overviewScreen, settingsScreen, credentialsScreen, docsScreen, aboutScreen, ...createDomainScreens()];
