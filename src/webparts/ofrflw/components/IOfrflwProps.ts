export interface IOfrflwProps {
  description: string;
  isDarkTheme: boolean;
  environmentMessage: string;
  userDisplayName: string;
}

export interface IOfferRequest {
  requestId: string;
  batchId: string;
  customerName: string;
  offerName: string;
  vendor: string;
  estimatedValue: number;
  submittedDate: string;
  status:
    | "Draft"
    | "Submitted"
    | "Pending Approval"
    | "Approved"
    | "Rejected";
}