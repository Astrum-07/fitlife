export const calculateBMI = (weight: number, height: number) => {
  const heightInMeters = height / 100;
  const bmi = weight / (heightInMeters * heightInMeters);
  return parseFloat(bmi.toFixed(1));
};

export const getBMIData = (bmi: number) => {
  if (bmi < 18.5) return { label: "Juda ozg'in", color: "#00C2FF", bg: "bg-blue-100" };
  if (bmi < 25) return { label: "Norma", color: "#87D53B", bg: "bg-green-100" };
  if (bmi < 30) return { label: "Ortiqcha vazn", color: "#F7D121", bg: "bg-yellow-100" };
  if (bmi < 35) return { label: "Semizlik", color: "#F2994A", bg: "bg-orange-100" };
  if (bmi < 40) return { label: "2-darajali semizlik", color: "#EB5757", bg: "bg-red-100" };
  return { label: "3-darajali semizlik", color: "#B82C2C", bg: "bg-red-200" };
};

export const calculateCalories = (u: { weight: number; height: number; age: number; activityFactor: number }) => {
  // Formula: (10*vazn)+(6.25*bo'yi)-(5*yosh)+5
  const bmr = (10 * u.weight) + (6.25 * u.height) - (5 * u.age) + 5;
  const total = bmr * u.activityFactor;
  return { bmr: Math.round(bmr), total: Math.round(total) };
};