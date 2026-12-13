import { DatePipe } from '@angular/common';
import { MatDialogRef } from '@angular/material/dialog';
import { of } from 'rxjs';
import { BudgetmanagerService } from '@services/budgetmanager/budgetmanager.service';
import { CategoryService } from '@services/category/category.service';
import { ConfirmDialogService } from '@services/confirm-dialog.service';
import { LoadingService } from '@services/loading.service';
import { SnackbarService } from '@services/snackbar.service';
import { SyncUnbudgetedExpensesDialogComponent } from './sync-unbudgeted-expenses-dialog.component';

describe('SyncUnbudgetedExpensesDialogComponent', () => {
  let component: SyncUnbudgetedExpensesDialogComponent;
  let budgetManager: jasmine.SpyObj<BudgetmanagerService>;
  let confirm: jasmine.SpyObj<ConfirmDialogService>;

  beforeEach(() => {
    budgetManager = jasmine.createSpyObj('BudgetmanagerService', ['syncBudgetEntries']);
    confirm = jasmine.createSpyObj('ConfirmDialogService', ['openConfirm']);
    component = new SyncUnbudgetedExpensesDialogComponent(
      budgetManager,
      {} as CategoryService,
      jasmine.createSpyObj<SnackbarService>('SnackbarService', ['success', 'warning', 'danger']),
      jasmine.createSpyObj<LoadingService>('LoadingService', ['show', 'hide']),
      confirm,
      new DatePipe('en-US'),
      jasmine.createSpyObj<MatDialogRef<SyncUnbudgetedExpensesDialogComponent>>('MatDialogRef', ['close']),
      { categoryId: 3, label: 'Unbudgeted Expenses' }
    );
    component.unbudgetedExpensesData = component.mapBudgetEntries([
      { id: 1, expensesBudgetCategoryId: 3, description: 'First', amount: 100 },
      { id: 2, expensesBudgetCategoryId: 3, description: 'Second', amount: 250 }
    ]);
  });

  it('starts with no selection and supports individual and select all changes', () => {
    expect(component.selectedExpenses).toEqual([]);
    component.toggleEntry(0, true);
    expect(component.someSelected).toBeTrue();
    expect(component.totalAmount).toBe(100);

    component.toggleAll(true);
    expect(component.allSelected).toBeTrue();
    expect(component.totalAmount).toBe(350);

    component.toggleAll(false);
    expect(component.selectedExpenses).toEqual([]);
  });

  it('only advances after an expense is selected', () => {
    component.onNext();
    expect(component.step).toBe(1);

    component.toggleEntry(1, true);
    component.onNext();
    expect(component.step).toBe(2);
  });

  it('syncs only the selected expense', () => {
    component.toggleEntry(1, true);
    component.onNext();
    component.dateUsed = new Date(2026, 11, 13);
    component.selectedExpenses[0].budgetCategoryId = 1;
    component.selectedExpenses[0].budgetCategoryName = 'Food';
    confirm.openConfirm.and.returnValue(of(true));
    budgetManager.syncBudgetEntries.and.returnValue(of({ data: null, message: 'Synced' }));

    component.onSync();

    expect(budgetManager.syncBudgetEntries).toHaveBeenCalledOnceWith([{
      budgetCategoryId: 1,
      expenseCategoryId: 0,
      description: 'Second',
      amount: 250,
      dateUsed: '2026-12-13'
    }]);
  });
});
