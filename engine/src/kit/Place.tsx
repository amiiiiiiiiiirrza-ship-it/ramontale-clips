import { LivingRoom } from "./places/LivingRoom";
import { Street } from "./places/Street";
import { Lab } from "./places/Lab";
import { Space } from "./places/Space";
import { DeepSea } from "./places/DeepSea";
import { Diner } from "./places/Diner";
import { Office } from "./places/Office";
import { Museum } from "./places/Museum";
import { Farm } from "./places/Farm";
import { Reservoir } from "./places/Reservoir";
import { Beach } from "./places/Beach";
import { Desert } from "./places/Desert";
import { Village } from "./places/Village";
import { Market } from "./places/Market";
import { PowerPlant } from "./places/PowerPlant";

// Every dressed set, by name. Each place brings its own floor, walls, background colour and lights,
// so a scene only adds characters, props and a camera.
export const PLACES = {
  livingRoom: LivingRoom,
  street: Street,
  lab: Lab,
  space: Space,
  deepSea: DeepSea,
  diner: Diner,
  office: Office,
  museum: Museum,
  farm: Farm,
  reservoir: Reservoir,
  beach: Beach,
  desert: Desert,
  village: Village,
  market: Market,
  powerPlant: PowerPlant,
} satisfies Record<string, React.FC>;

export type PlaceName = keyof typeof PLACES;

export const Place: React.FC<{ name: PlaceName }> = ({ name }) => {
  const Set = PLACES[name];
  return <Set />;
};
