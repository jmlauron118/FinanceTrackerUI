export interface BudgetEntryResponseDto {
    id: number;
    budgetEntryId: number;
    budgetCategoryId: number;
    budgetCategoryName: string;
    expenseCategoryId?: number;
    expenseCategoryName?: string;
    description: string;
    amount: number;
    dateUsed: string;
}
