export interface BudgetEntryRequestDto {
    id?: number;
    budgetCategoryId: number;
    expenseCategoryId?: number;
    description: string;
    amount: number;
    dateUsed: string;
}
