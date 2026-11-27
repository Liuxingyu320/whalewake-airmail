# Whalewake Air Mail · 鲸航邮局

[![make.fun flight game bounty](https://make.fun/badge/best-flight-game-20261126-0057.svg)](https://make.fun/bounty/best-flight-game-20261126-0057)
[![Rank](https://make.fun/badge/best-flight-game-20261126-0057/Liuxingyu320/whalewake-airmail/rank.svg)](https://make.fun/bounty/best-flight-game-20261126-0057/leaderboard)
[![Reward](https://make.fun/badge/best-flight-game-20261126-0057/Liuxingyu320/whalewake-airmail/reward.svg)](https://make.fun/bounty/best-flight-game-20261126-0057)

Fly a twin-engine postal seaplane through a strait of migrating skywhales. Its brass listening horns cut their voices into wax. The altitude and bank of your recording pass shape the notes on the sound postcard you bring home.

![Flying the first post ring over Saltglass Sound](screenshots/01-saltglass.jpg)

## Play offline

Download and unpack the repository, then open **game/index.html** in desktop Chrome with WebGL enabled. Select a route and choose **Accept dispatch**. The game includes its renderer, fonts and synthesized audio. English and 简体中文 are available from the flight desk.

下载并解压后，双击 **game/index.html** 即可离线游玩。点击右上角的「中文」切换语言，在航务室选好班次后接单起飞。

| Control | Action |
| --- | --- |
| ↑ / ↓ or W / S | Climb / descend |
| ← / → or A / D | Bank and turn |
| Hold left mouse and drag | Steer in both axes |
| Q / E or mouse wheel | Reduce / increase throttle |
| Space or right mouse | Hold to record a nearby whale. Press over a lightship to release its mail. |
| F | Extend or retract landing flaps |
| V | Switch between chase view and cockpit |
| Esc / M / ? | Pause, toggle sound or open the logbook |

## The dispatches

| Route | Delivery |
| --- | --- |
| **Saltglass Sound** · 盐晶海峡 | At first light, thread two brass post rings and record a calf's first song for the keeper at Lantern Quay. |
| **Cinder Narrows** · 余烬水道 | Fly the evening relay. Drop two parcels over the lightships below 72 m, then make port at Cinder Roads. |
| **The Blue Nocturne** · 蓝夜序曲 | Under the aurora, record two migrating voices for a duet and follow the landing lights to North Star Pier. |

Bring the plane down between the two lines of buoys, along their north–south axis. Ease off the throttle, extend flaps, approach below 62 kt and level the wings as you touch the water. Fuel remaining, accuracy and touchdown quality contribute to your score. A failed leg can be retried from its last postmark. The dispatch desk keeps the highest-scoring sound postcard for each route in the browser's local storage when available.

## Reproduce the dossier

With Node.js 22.18 or later, run this from the repository root.

~~~sh
MAKEFUN_OUTPUT_DIR=out node main.ts
~~~

The entry point copies the static game and four unedited browser screenshots into `out/` and writes `out/dossier.json` with the kit's `vendor/makefun-game.ts`.

The aircraft, skywhales, scenery, flight model, menus, sound and music were made for this game. The local renderer is [Three.js r160](game/vendor/THREE-LICENSE.txt). The interface uses [Barlow Condensed](game/type/OFL.txt). The game's original source and artwork are available under the [MIT license](LICENSE).
