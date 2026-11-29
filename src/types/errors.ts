export class CategoryInUseError extends Error {
  constructor() {
    super('A categoria possui transações e não pode ser excluída.');
    this.name = 'CategoryInUseError';
  }
}

export class DuplicateBudgetError extends Error {
  constructor() {
    super('Já existe uma meta para esta categoria neste mês.');
    this.name = 'DuplicateBudgetError';
  }
}
