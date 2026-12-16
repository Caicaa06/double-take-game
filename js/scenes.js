// The campaign: four scenes in rising difficulty.
import { harborScene } from "./scene-harbor.js";
import { kitchenScene } from "./scene-kitchen.js";
import { forestScene } from "./scene-forest.js";
import { marketScene } from "./scene-market.js";

export const SCENES = [harborScene, kitchenScene, forestScene, marketScene];

export function sceneById(id) {
  return SCENES.find((scene) => scene.id === id) ?? SCENES[0];
}
