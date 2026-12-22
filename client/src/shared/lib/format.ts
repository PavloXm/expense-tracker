const money = new Intl.NumberFormat('uk-UA', { style: 'currency', currency: 'UAH' });
const date = new Intl.DateTimeFormat('uk-UA', { dateStyle: 'medium', timeZone: 'UTC' });

export const formatMoney = (amount: number) => money.format(amount);

/** Приймає дату без часу у форматі YYYY-MM-DD. */
export const formatDate = (isoDate: string) => date.format(new Date(isoDate));
