/** List and filter customers for the selected Asaas account. */
import { createRecords } from "../records.ts";
/** Build the customers screen. */
export const createCustomers = () => createRecords("customers");
