const pad = (n: number) => String(n).padStart(2, '0');

/** ローカルの日付の YYYY-MM-DD */
export const localYmd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const todayString = () => localYmd(new Date());
