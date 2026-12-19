import Combo from "@/components/Home/Combo";
import CategorySection from "@/components/Home/CategorySection";
import ClubJersey from "@/components/Home/ClubJersey";
import CountryJersey from "@/components/Home/CountryJersey";
import FeaturedProducts from "@/components/Home/FeaturedProducts";
import HeroImage from "@/components/Home/HeroImage";
import Jacket from "@/components/Home/Jacket";
import Kidsset from "@/components/Home/Kidsset";
import RetroJersey from "@/components/Home/RettroJersey";
import TeamData from "@/components/Home/TeamData";
import TeamPicker from "@/components/Home/TeamPicker";
import TeamResults from "@/components/Home/TeamResults";

export default async function Home() {
  return (
    <div className="min-h-screen px-5">
      <HeroImage />
      <TeamData>
        <TeamPicker />
        <FeaturedProducts />
        <TeamResults />
      </TeamData>
      <Jacket />
      <Combo />
      <CategorySection />
      <ClubJersey/>
      <CountryJersey/>
      <RetroJersey />
      <Kidsset />
    </div>
  );
}