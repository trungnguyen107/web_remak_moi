import ConstructionCalculator from "../components/ui/ConstructionCalculator";

export const metadata = {
  title: "Công cụ Bóc tách Khối lượng | Remak",
  description: "Tính toán tự động số lượng vật tư cách âm, cách nhiệt, tiêu âm cho phòng thu, nhà xưởng.",
};

export default function CongCuPage() {
  return (
    <main className="min-h-screen bg-slate-50 pt-24 pb-20">
      <div className="container mx-auto px-4 max-w-6xl">
        <ConstructionCalculator />
      </div>
    </main>
  );
}
