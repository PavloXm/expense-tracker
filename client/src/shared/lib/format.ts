const date = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' });

/** Приймає дату без часу у форматі YYYY-MM-DD. */
export const formatDate = (isoDate: string) => date.format(new Date(isoDate));

/** Додає суми в центах, щоб не накопичувати похибку дробових чисел. */
export const sumMoney = (amounts: number[]) =>
  amounts.reduce((total, amount) => total + Math.round(amount * 100), 0) / 100;
