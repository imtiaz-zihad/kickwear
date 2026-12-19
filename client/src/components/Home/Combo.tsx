import CategoryProducts from "./CategoryProducts";

// Combo offers (several jerseys at one price). Hidden until a combo exists.
export default function Combo() {
  return (
    <CategoryProducts slug="combo" title="Combo Offers" limit={5}/>
  );
}