/** List and filter payments for the selected Asaas account. */
import { createRecords } from "../records.ts";
/** Build the payments screen. */
export const createPayments = () => createRecords("payments");
