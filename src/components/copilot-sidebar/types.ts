export type CopilotVariant = "v1" | "v2" | "v3" | "v4" | "v5" | "v6" | "v7" | "v8" | "v9";

export type CopilotWorkflowId =
  | "outstanding-invoices-last-month"
  | "create-invoice-canny-cakes";

export type ActiveWorkflowState = {
  workflowId: CopilotWorkflowId;
  /** Index of the last completed workflow step */
  stepIndex: number;
};

export type CopilotWorkflowStep = {
  id: string;
  opensCanvas?: boolean;
  /** When set, the user's message must match before this step runs */
  matchUserMessage?: (text: string) => boolean;
  buildAssistantMessage: (userText: string) => Omit<CopilotMessage, "role">;
};

export type CopilotWorkflowDefinition = {
  id: CopilotWorkflowId;
  label: string;
  matchUserMessage: (text: string) => boolean;
  steps: CopilotWorkflowStep[];
};

export type ProfitChartSeries = { id: string; data: { x: string; y: number }[] }[];

export type InvoiceRow = {
  id: string;
  date: string;
  customer: string;
  total: string;
  outstanding: string;
  issued: string;
  status: string;
};

export type InvoiceLineItem = {
  description: string;
  quantity: number;
  unitPrice: string;
  amount: string;
  vatRate: string;
  vatAmount: string;
};

export type InvoiceDocument = {
  invoiceNumber: string;
  issueDate: string;
  dueDate: string;
  status: string;
  sentStatus?: string;
  from: {
    name: string;
    addressLines: string[];
    email?: string;
  };
  billTo: {
    name: string;
    addressLines: string[];
    email?: string;
  };
  deliverTo?: {
    name: string;
    addressLines: string[];
    email?: string;
  };
  lineItems: InvoiceLineItem[];
  subtotal: string;
  deliveryFee?: string;
  vatRate: string;
  vatAmount: string;
  total: string;
  notes?: string;
};

export type CopilotMessage = {
  role: "user" | "assistant";
  content: string;
  attachmentNames?: string[];
  cardTitle?: string;
  cardTimestamp?: string;
  canvasTitle?: string;
  invoices?: InvoiceRow[];
  totalRecords?: number;
  profitChartData?: ProfitChartSeries;
  invoiceDocument?: InvoiceDocument;
  workflowId?: CopilotWorkflowId;
  workflowStepId?: string;
};

export type OpenCanvasIndex = number | "getting-started" | null;

export type CopilotChatComposerProps = {
  question: string;
  setQuestion: (value: string) => void;
  onSend: () => void;
  isWaitingForResponse: boolean;
  isCanvasLoading?: boolean;
  textareaId: string;
  ariaLabel?: string;
  ariaLabelledBy?: string;
  /** Landing screen: split layout (field above, actions below) even before text wraps */
  defaultMultilineLayout?: boolean;
};

export type CopilotSidebarsProps = {
  variant?: CopilotVariant;
};
