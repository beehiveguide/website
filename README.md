# Beehive Guide

One page per Utah community, built from public data and hosted on Firebase.

Run every command below from this `website` folder. You need Node.js (version 18 or newer).

## Audience

The site focuses on rural communities in Utah. It serves two groups:

- Current rural residents, especially younger adults getting started in independent life, with local knowledge.
- Back-to-the-land types and homesteaders moving to rural life in Utah.

The site values civic mindedness, small businesses and local economies. A business gets listed only if it is local and independent.

## Folders

- `sources/` has the raw downloads used to build the site. Each source has its own folder. When a source takes more than one download (PRISM, NOAA, GNIS search exports), those files share a subfolder.
- `sources/sources.json` has each source's name, link and download date. Page citations use the names and links. A source with a `license` (name and link) shows it after the name as a small gray italic sans-serif link in parentheses, like "UGRC (CC-BY-4.0)."
- `config/` has the files you edit by hand:
  - `site.json` holds the site name, tagline, web address, link style and phone prefix limits.
  - `excluded_places.json` lists places to leave out.
  - `included_places.json` lists places to keep even when UGRC doesn't list them.
  - `corrections.json` has fixes to source data, so the source files stay as downloaded.
  - `origin_rewrites.json` has the reworded name origins. Each entry keeps the book's `original` text, and its `rewrite` is used only while the book still says the same thing. An empty `rewrite` hides the origin. `"alsoFrom": ["vanCott"]` adds a second source to the town's citation line ("Adapted from Origins of Utah Place Names and Utah Place Names") for origins that use details from Van Cott's book.
  - `landform_words.json` has the plain words the soil paragraph uses for soil survey landforms ("fan remnants" -> "on foothill slopes"). Landforms that share a phrase count together. The build warns about any landform not listed. Pick words that describe the land: the survey's "alluvial flats" (low flat land along streams) read "bottomland," not "valley floors," which sounds like a whole basin. "Bottomland" is a mass noun, so its verbs are singular ("Bottomland drains somewhat poorly"; `SINGULAR_FORMS` in `10_pages.js`). The survey's terraces (stream, strath and plain "terraces") read "land along streams or lakes," also singular.. The `byParentMaterial` section words vague landforms by what the soil formed from (the survey's parent material, extracted by `clip_ssurgo.py`): "terraces" on lake sediment read "ancient lakeshore benches," on stream deposits "land along streams," on windblown sand "windblown sand benches"; valley or basin floors on slope alluvium read "land at the foot of slopes." Terraces with no recorded material keep "land along streams or lakes." Terraces with no recorded material that are rated for flooding (rare or more) read "land along streams," since a stream floods them. `byTown` holds local knowledge where the data can't say (Plymouth's terraces are beside the Malad River). Current entries: Plymouth, Hanksville (Sheppard soil is windblown sand), Salem, West Mountain and Lehi (Sterling soil is lake and stream deposits on Lake Bonneville benches) and Tremonton (Fielding soil is on low lake terraces), checked against USDA series descriptions.
  - `higher_ed_names.json` has college names to use where dropping UGRC's dash ("Utah State University - Beaver Campus") reads badly.
  - `tribal_police.json` names the tribal police for each reservation.
  - `tribal_first.json` lists tribal communities (besides the Navajo Nation) where tribal police come first and the sheriff "also has jurisdiction over crimes by non-Native people."
  - `school_districts.json` has each school district's full name ("Duchesne County School District") and website, by UGRC's short name.
  - `higher_ed_urls.json` has college and university websites, by name, for ones UGRC lists without one.
  - `photos.json` lists each photo: its original, web versions, caption, alt text and credit.
- `config/posts.json` lists the blog posts (see Blog below).
- `posts/` has each blog post's body as HTML, one file per post.
- `scripts/` has the build steps, numbered in the order they run. `scripts/lib/` has the helpers the steps share. `scripts/tools/` has tools you run by hand that aren't part of the build, such as `filter_utah_stations.js` (see the NOAA note under Update a source).
- `templates/` has the HTML for the town pages, index, 404 page, header and footer.
- `static/` has files copied into the site as is: web fonts trimmed to Latin as WOFF2 (`static/fonts/`: Roboto Slab, Roboto and Zilla Slab), Bootstrap 5.0.2 and the site stylesheet (`static/css/`), Leaflet 1.9.4 for the maps (`static/leaflet/`) and web-sized photos (`static/images/`). Original downloads stay in `sources/fonts/`, `sources/libraries/` and `sources/photos/originals/`.
- `build/` holds the intermediate files. It's made by the scripts, so don't edit it.
- `public/` is the finished website. It's also made by the scripts.

## What goes where

The `beehiveguide` folder holds four things:

- `website/` is the project and the only part that goes to GitHub. Its `.gitignore` leaves out the built site (`public/`), the build steps' working files (except `build/communities.json`) and the raw data downloads in `sources/` (except `sources/sources.json`). Those stay on this computer.
- `drive/` is for files that sync to the Beehive Guide Google Drive: design files (icons, logo versions, social images) and full-size photo originals. The site doesn't use anything in it directly.
- `downloads/` is a staging folder for downloaded files that Claude needs to process. Download files here first, then have Claude move or process them into the right project folder. Nothing in this folder is used by the site or synced to GitHub.
- `trash/` is a holding spot for files we may not need. Nothing in it is used by the site or synced to GitHub.

## Syncing

**Google Drive:** `drive/` syncs to the Beehive Guide Google Drive (`beehiveguide@gmail.com`) through Google Drive for desktop. Keep it next to `website/`: `config/photos.json` points to the photo originals at `../drive/photos/originals/`.

**GitHub:** `website/` is the repository (`github.com/beehiveguide/website`), managed with Git in Terminal over SSH. The `.gitignore` keeps large and generated files out.

### One-time GitHub setup

1. Create an empty repository named `website` under the `beehiveguide` GitHub account. Do not add a README, license or `.gitignore` because these files already exist locally.
2. Set up an SSH key on this computer using the email on the GitHub account:

   ```sh
   ssh-keygen -t ed25519 -C "beehiveguide@gmail.com"
   eval "$(ssh-agent -s)"
   ssh-add --apple-use-keychain ~/.ssh/id_ed25519
   pbcopy < ~/.ssh/id_ed25519.pub
   ```

   Press Enter to accept the default file location and add a passphrase if you like.

3. On GitHub, go to Settings → SSH and GPG keys → New SSH key. Paste the copied public key and save it.
4. Check the connection:

   ```sh
   ssh -T git@github.com
   ```

5. To keep the key loaded after a restart, add this to `~/.ssh/config`:

   ```text
   Host github.com
     AddKeysToAgent yes
     UseKeychain yes
     IdentityFile ~/.ssh/id_ed25519
   ```

### First push

After creating the empty GitHub repository and setting up SSH, run:

```sh
cd ~/Documents/beehiveguide/website
git init
git config user.name "Beehive Guide"
git config user.email "beehiveguide@gmail.com"
git add .
git status
```

Check the status carefully to make sure no large downloads or generated files are listed. Then run:

```sh
git commit -m "First commit"
git branch -M main
git remote add origin git@github.com:beehiveguide/website.git
git push -u origin main
```

### Future updates

After making changes to tracked project files:

```sh
git add .
git commit -m "What changed"
git push
```

**Firebase:** Deploy from this computer after a build (see Deploy below). The finished `public/` folder isn't stored on GitHub.

## Update a source

1. Download the new file into `downloads/`.
2. Move it into its folder under `website/sources/` and remove the old version. The scripts find most files by how their names start, so two versions in one folder can clash.
3. Change its `downloaded` date in `sources/sources.json`.
4. For a new census, put the files in a folder named for the year (`ut2030.dhc`) and update the `url` in `sources/sources.json`. The scripts read the year from the folder name, and pages label the source "2030 U.S. Census" on their own.
5. Build (see below) and check the counts the build prints.

| Source                                                       | Folder                           | Used for                                             |
| ------------------------------------------------------------ | -------------------------------- | ---------------------------------------------------- |
| 2020 Census DHC (`utgeo2020.dhc` and `ut000012020.dhc` only) | `sources/census/ut2020.dhc/`     | Population, households, census places                |
| GNIS federal codes (`FederalCodes_UT.txt`)                   | `sources/gnis/federal-codes/`    | Master list of places                                |
| GNIS search exports (CSV)                                    | `sources/gnis/search-exports/`   | Elevation. Add as many exports as needed.            |
| UGRC SGID layers (GeoJSON)                                   | `sources/ugrc/`                  | Schools, parks, post offices, ZIP areas and more     |
| UGRC Populated Places 2010                                   | `sources/ugrc/populated-places/` | Which unincorporated places to keep, 2010 population |
| NANPA central office codes (`CoCodeAssignment...txt`)        | `sources/nanpa/`                 | Area codes, prefixes                                 |
| PRISM 1991-2020 normals (CSV)                                | `sources/prism/monthly_normals/` | Annual precipitation                                 |
| NOAA 1991-2020 annual/seasonal normals, by station (CSV)     | `sources/noaa/multivariate_annual_normals/` | Freeze-free days, last spring and first fall freeze |
| USDA hardiness zones by ZIP (`phzm_us_zipcode_2023.csv`)     | `sources/usda/`                  | Hardiness zone                                       |
| USDA gSSURGO soils, clipped to town boundaries (`town_soils.json`) | `sources/usda/ssurgo/` | Soil paragraph (places with a Census boundary only) |
| Census TIGER/Line places (`tl_2025_49_place.zip`) | `sources/census/place-boundaries/` | Town and CDP polygons for the soil clip |
| Census reservations (`FederalAmericanIndianReservations_Utah.geojson`) | `sources/census/reservations/` | Tribal police for places inside a reservation |
| USPS post office pages (`post_office_urls.json`)             | `sources/usps/`                  | Post Office button                                   |
| Origins of Utah Place Names (`utah_place_names.json`)        | `sources/books/`                 | Founding year, name origin                           |
| Utah Place Names (Van Cott, 1990), read through Online Utah's town histories | None (not downloaded) | Extra name origin details (`alsoFrom`) |

Notes:

- **PRISM:** PRISM takes at most 500 locations per batch. Upload lists live in `sources/prism/locations/`. After a build, `build/prism_locations_needed.csv` lists the communities still missing precipitation. Upload that file to PRISM and add the result to `sources/prism/monthly_normals/`.
- **NOAA:** Freeze data comes from NOAA's 1991-2020 Annual/Seasonal Normals. To update:
  1. Download the by-station archive (`us-climate-normals_1991-2020_..._annualseasonal_multivariate_by-station_....tar.gz`) from https://www.ncei.noaa.gov/data/normals-annualseasonal/1991-2020/archive/ into `downloads/`.
  2. Extract the CSVs into `sources/noaa/multivariate_annual_normals/`.
  3. Remove the non-Utah stations:

     ```sh
     node scripts/tools/filter_utah_stations.js sources/noaa/multivariate_annual_normals
     ```

     This keeps files whose station name ends in ", UT US" and **deletes the rest**. It can't be undone, so re-extract the archive if something goes wrong. It deletes nothing if no Utah files match.
  4. Build. `08b_freeze.js` uses NOAA's 50% dates for a 32°F freeze and gives a community a station's numbers only if the station is within 8 km and 100 m of elevation. Communities with no station that close get no freeze data, and the page leaves out that line. The limits are set at the top of the script, and the build prints each match so you can check it.
- **Soil (gSSURGO):** The full Utah geodatabase is over 1 GB, so only the soils inside Census place boundaries (cities, towns and CDPs) are kept. To update:
  1. Download `gSSURGO_UT` from https://www.nrcs.usda.gov/resources/data-and-reports/gridded-soil-survey-geographic-gssurgo-database into `downloads/` and unzip it.
  2. Install the tools once: `pip install geopandas pyogrio`
  3. Run `python3 scripts/tools/clip_ssurgo.py ../downloads/gSSURGO_UT.gdb`. It writes `sources/usda/ssurgo/town_soils.json` (about 6 MB). It takes about 2 minutes. Flooding, water table and bedrock depth come from each component's own tables (`comonth`, `cosoilmoist`, `corestrictions`), not from the map unit summary (`muaggatt`), which gives every component in a unit the same worst-case value.
  4. Move the `.gdb` and `.7z` to `trash/`, then build.

  How the soil paragraph works (`08c_soil.js` makes `build/soil.json`; `10_pages.js` writes the text; limits are at the top of `08c_soil.js`):
  - Only soils with a 0-8% representative slope count ("terrain most suitable for cultivation"), weighted by acres in town. Soils on mesas, plateaus, ridges, sand dunes, beaches and washes (channels, drainageways) are left out (`NON_GARDEN_LANDFORMS`), since nobody gardens or builds there. So are mountain slopes, hillsides and hills (`STEEP_LANDFORMS`), and any map unit named for slopes steeper than 15% such as "1 to 35 percent slopes" (`MAX_UNIT_SLOPE`): their gentle components are small patches inside rough terrain. Edge slivers under 1% are also left out. Towns with under 10 such acres get no paragraph.
  - The paragraph opens with "On terrain most suitable for cultivation," only when under 85% of the town's soil counts (`arableShare` in `soil.json`, limit `SCOPE_MAX_SHARE` in `10_pages.js`). Flat towns just say "Soils are mostly...".
  - Topsoil is the top mineral layer. Leaf litter (O horizons) is skipped in `clip_ssurgo.py`.
  - Textures: those covering 10% or more, largest first, stopping once the list covers 85% of the land (`TEXTURE_SHARE`, `TEXTURE_COVERAGE`). "Stratified" textures read "layered soils". A texture gets a place ("fine sand in low spots") only when it is an outlier, mostly on a landform other than the town's main one or two. No percentages are shown: when no texture carries a place, the plain ones are grouped ("mostly clay loam and loam with varying degrees of sand"); when one does, the list keeps its place note without a number ("mostly clay loam and loam on floodplains"). Places that aren't a city or town (communities within town boundaries) say "the community" in hazard sentences ("Parts of the community occasionally flood") and the farmland sentence says "the area within city limits" for cities and "the area within town limits" for towns and communities, not "the area."
  - The paragraph runs: textures, then topsoil (pH class with the average, salt only when slightly saline or worse, organic matter as a class with no percent), then problems, then farmland rating last. pH range, water retention and hazard percentages are not shown.
  - Problems: "Most soils are poorly drained" (or "hold little water") only when the main class is poorly or very poorly drained, or excessively drained; somewhat poorly drained is left out. Then one sentence per landform listing its problems, flooding first, at most three per sentence ("Low spots occasionally flood, drain poorly and have a high water table."). Flooding says how often, from the survey's class: "occasionally," "frequently" or "very frequently", with the rest in "They also ...". Flooding is not mentioned for floodplains, since it goes without saying. Problems with no clear place start "Parts of the town". That includes flooding or a high water table found mostly on the town's main landform, since "Valley floors have a high water table" would sound like all of it. Bedrock within 20 inches names its landform (or "in some areas" when that is the main landform or unclear) and is skipped on rock benches (the name says it). Salt is a problem only at slightly saline or worse. Fast drainage and little water get a reason when the texture explains it: "Floodplains drain quickly because the soils are sandy and gravelly." (sandy, gravelly or stony, when 40% or more of that land is). The reason is added only when every problem in the sentence is fast drainage or little water. Other problems (poor drainage, flooding, salt) get no reason, since the survey data doesn't say why. Flooding is always listed before drainage. When flooding has no clear place and the poorly drained land is floodplains, they are the same land, so one sentence covers both ("Parts of the area occasionally flood and drain poorly"). Guiding idea for the soil paragraph: make people aware of the conditions and hazards in their area so they can watch for them, rather than map exactly where each one is. Dry land leads with what it is made of and skips "because": "Foothill slopes are sandy and drain very quickly," "Most soils are sandy and hold little water." A name that already says it ("windblown sand benches") adds no reason. Ancient lakeshore benches start a sentence as "Benches formed by ancient lakeshores." Textures are grouped when the listed ones mix plain and sandy or rocky ones: textures with no sand or rock word in the name (clay loam, loam) lead, and the rest only add what they bring: "Soils are mostly clay loam and loam with varying degrees of sand." Only sand is named as an outlier, since rock has its own sentence. Rockiness comes from rock fragment volume over the top 20 inches (`rootRockPct`, `rootCobbleRockPct`, `rootBigRockPct` from `chfrags`, pulled by `clip_ssurgo.py`), acre-weighted over the arable land: 15-35% "somewhat," 35-60% "very," 60% or more "extremely," the survey's own cutoffs for gravelly/cobbly texture classes; under 15% says nothing. The sentence follows the texture sentence: "It's also somewhat gravelly and cobbly." How widespread it is comes from the share of arable land that is rocky (15% rock or more): under 50% says "in some areas," 50-90% says "in most areas," and 90% or more says nothing ("It's also somewhat gravelly in most areas."). Gravelly is always named; cobbly when cobbles and stones (75 mm and up) are 5% or more; stony when stones (250 mm and up, about 10 inches) are 3% or more. The percentages and place notes are dropped in this form, so it is skipped when any listed texture carries a place note, or when there are no plain textures or no outliers (those keep the old list with percentages). Topsoil color comes from the official series descriptions (`sources/usda/osd/series_colors.tsv`: A horizons in the top 8 inches, dry and moist, pulled from soilseries.sc.egov.usda.gov; 294 of the 308 series with 10% of some town's arable land had a readable page; Cedarview, Circlevalley, Filoa, Jepp, Longvalley, Redfield, Renrut and Tusher have no page). Series with 10% or more of a town's arable acres count, if together they cover 40% or more. The sentence lists the dry colors, keeping light/dark words ("Topsoil is light brownish gray"). A moist clause follows in parentheses only when it adds something: "darkening to black in places when moist" when a moist color family is new, "becoming darker red and brown when moist" when a gray or pinkish gray dry color turns brown or red, or "becoming darker when moist" when a light or pale color is named and nothing else changes. Otherwise nothing is said about wet soil. Towns without enough color data keep "Topsoil is moderately alkaline ...". The topsoil sentence leads with organic matter, then color ("Topsoil has moderate organic matter and is light brownish gray (becoming darker when moist)."). pH is about the soil as a whole, not just the topsoil: it uses the depth-weighted pH of the top 20 inches (`rootPh`, from `clip_ssurgo.py`), in its own sentence ("Soil is moderately alkaline (average pH 8.2).", plus "and slightly saline" when it is). Mixed pH: when two or more of the three pH groups (acidic under 6.6, neutral 6.6-7.3, alkaline over 7.3) each cover 15% or more of the arable land, an average hides it, so the average pH number is dropped. With two groups: "Soil pH averages slightly alkaline, ranging from 7.2 (neutral) to 8.5 (strongly alkaline)." (the average's level, then the lowest and highest values with their levels). With three groups, each is listed largest first with its own range: "Portions of the soil are slightly acidic (pH 6.1 to 6.3), portions moderately alkaline (pH 7.9 to 8.2) and portions neutral (pH 7.0)." Values come from `phSplit` in `08c_soil.js`, also on root-zone pH. 79 pages qualify: 73 with two groups, 6 with three. The group edges (6.6 and 7.3) are hard lines, so a town with pH 7.2 and 7.5 soils can qualify even though the two are close.

The bedrock, hardpan and claypan sentences say "in places" (not "in some areas," so they don't repeat the rockiness sentence's "in some areas") and sit right after the rockiness sentence (before the topsoil sentence), in that order. Hardpans (caliche, duripans and similar cemented layers) and claypans (natric) within 20 inches are noted like bedrock, as "Claypan lies within 20 inches" with no "a" or definition when they cover 10% of arable acres. Surface rock (stones, cobbles, boulders) is pulled by `clip_ssurgo.py` as `surfaceRockPct` but not used, since no town has it on 10% of its arable land. Mesas and plateaus are left out of the soil text (they are usually outskirts) unless they are half or more of the town's gentle land, or the town is in `byTown` with `includeLandforms` after checking where it sits: Hurricane (Hurricane Bench), Blanding (White Mesa) and Monticello (Great Sage Plain).
  - Limits for noting a problem (`08c_soil.js`): bedrock within 20 inches or a water table within 2 feet on 10% or more, occasional or more frequent flooding on 5% or more, drainage or salinity on a landform that is worse than the town's main class (slightly saline or worse for salt). A hazard names a landform only when most of the hazard is on it and at least half of that landform has it (`HAZARD_FORM_SHARE`); otherwise the sentence says "Parts of the town". That keeps "Foothill slopes flood" from appearing when only the wet part of the fans does.
  - Farmland: 'USDA rates 41% of the city “prime farmland if irrigated” and 10% “farmland of statewide importance.”' The quoted phrases are the official USDA class names, with the period inside the closing quote (AP style). "if irrigated" is used when most prime land is prime only if irrigated; otherwise it's "prime farmland." These are shares of the whole town's mapped acres. A town with no prime farmland says 'USDA rates 36% of the town “farmland of statewide importance.”' ("nearly all" at 95% or more.)
- **UGRC:** Keep the layer name at the start of the file name, like `Schools_PreKto12_...geojson`.
- **Community services:** The sections below Growing Info (each with its own heading) come from the UGRC layers through `04_schools.js`, `05_places.js` and `06_services.js`, and are written by `servicesHtml()` in `10_pages.js`. It runs public safety (police and fire), library, parks and cemeteries, PreK-12 schools, higher education, then healthcare (hospitals only), and leaves out empty parts. Parks, libraries and cemeteries past `BIG_LIST` (5) become a three-column list, PreK-12 schools are one paragraph up to `SCHOOL_ONE_PARAGRAPH` (8), then a paragraph for elementary schools and one for middle and high schools, each opening with a count ("Vernal has a preschool and five elementary schools."), and past `SCHOOL_TABLE_MIN` (15) a striped table with a search box and menus for level and district or type (`static/js/schools.js`). A tally of schools by level leads whenever a level has more than one school. Fewer are written as sentences; a small town's one cemetery follows its parks in the same paragraph ("It also has the Mendon City Cemetery, which dates to 1860."). Left out: residential treatment and online schools, college classes in jails and prisons, single graves in the cemetery layer, and fire training and logistics centers. Parks named only "Park," "Ball Park" and the like are counted in the sentence for small towns and left off long lists. College websites missing from UGRC go in `config/higher_ed_urls.json`. School district full names and websites are in `config/school_districts.json`.
- **Reservations:** Census reservation boundaries come from TIGERweb (https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/AIANNHA/MapServer, layer 2), queried for Utah and saved as GeoJSON. `06_services.js` gives every community inside a reservation that reservation's tribal police (`config/tribal_police.json`). UGRC's own tribal police areas cover only scattered trust land, so they aren't used.
- **Fixing a value in a source:** Don't edit the source file. Add the fix to `config/corrections.json` with a note on why. Cemetery years that look wrong go under `cemetery_years` (`cemetery`, `city`, `year`; an empty year hides it).

## Social Links

The footer icons and the Social Media list on the contact page both come from `social` in `config/site.json`, in the order listed (now Instagram, Bluesky, YouTube). Each entry has a `name` and a `url`.

To add a channel:

1. Save its icon as `templates/parts/icons/<name in lowercase>.svg`, like `bluesky.svg`. The build finds the file by the entry's `name`, so the two must match. Use `viewBox="0 0 640 640"`, `aria-hidden="true"`, `focusable="false"` and `fill="currentColor"` on the paths, as in the other icons. Font Awesome Free icons are CC BY 4.0, so keep their comment in the file.
2. Add the entry to `social` in `config/site.json`, where it should appear.
3. Add the channel to the credit comment in `templates/parts/footer.html`.
4. Run `npm run pages`.

To hide a channel without losing it, remove its entry from `social` and keep the icon file. Mastodon (`https://mastodon.social/@beehiveguide`) and Threads (`https://www.threads.com/@beehiveguide`) are hidden this way.

## Blog

The blog page is `blog.html` (served at `/blog`), listing the posts newest first. Posts are in `blog/`.

To add a post:

1. Put the photos' originals in `../drive/photos/originals/` and make web versions in `static/images/blog/`: `<id>.webp` at full size and `<id>-640.webp` 640 pixels wide.
2. Add each photo to `config/photos.json` with its caption, alt text and `photographer`. Add `thumbPosition` (like `"62% 50%"`) to shift what the square homepage thumbnail shows; it's centered by default. The credit reads "Photo: <photographer>." Add `photographerUrl` to link the name and `source` to add "/Flickr" or the like. For a photo with more than one source, `credit` replaces the whole credit line ("Photos: FamilySearch. Background: Cleveland Museum of Art/Unsplash."). Write a link as `[text](url)`.
3. Add the post to `config/posts.json`: `slug` (its file name), `title`, `shortTitle` (an optional shorter title for the homepage), `hideOnHome` (`true` keeps a post off the homepage), `date` (`2026-11-01`), `author`, `lead` (a short summary shown in larger type above the article, on the blog page and as the search and sharing description), `photo` (the top photo's id) and `shareImage` (a 1200 x 630 JPEG in `static/images/`). Add `updated` with a date after a big change. If you rename a post's file, put the old name in `oldSlugs` (a list) so the build adds a redirect to firebase.json.
4. Write the body in `posts/<slug>.html` as plain HTML with `<h2>` and `<h3>` headings. Put `{Photo id}` on its own line for a photo and `{Video youtubeId | caption | credit}` for a YouTube video. The credit, like "Bureau of Land Management/YouTube," links to the video on YouTube.
5. Run `npm run pages`.

## Bookshop and Awin

Ads are picked in the visitor's browser, so each page view can differ. `scripts/lib/affiliate.js` turns the config files into `public/js/ads-data.js`, and `static/js/ads.js` fills the ad spots from it. A local `npm run pages` shows gray placeholders; `npm run deploy` adds `--live-ads` so the live site gets the real Bookshop and Awin ads.

**Config**

- `affiliate` in `config/site.json`: `mode` (`"on"`), `followShare` (0.2, so every 5th page view), `followWeights` (how often each Follow channel comes up: Instagram 5, YouTube 3, Threads 1) and `bookshopShare` (0.35, so every 3rd view).
- `config/bookshop.json`: each book's `isbn` (the widget SKU), `title` and `topics`. `featuredOnly` books work only in the sidebar widget. `disabled` books are skipped (use it for a book whose widget shows a 404).
- `config/awin.json`: `images` (the pictures), `text` (text links), `brandCopy` (the title, line and link text under a card, per brand), `brandTopics` (tags per brand) and `textPageShare` (0 turns text links off).
- Picture fields: `shape` is `box` (bottom row), `banner` (wide, top of page), `tall` or `side` (sidebar). Optional: `title` and `text` (copy beside a logo banner), `flip` (makes the first line the big link), `logo` and `logoWidth` (logo card), `pad` (white padding around the picture), `bare` (no text under the card) and `native` (shows at its own size).

**Tags**

Books and Awin brands can have several `topics`. Default spots use only those tagged `general` (broad interest); if none are tagged, everything is used. Other tags (books use general, food-cooking, gardening, homesteading, small-farms, crafts-hobbies, outdoors-nature, native-american, history; Awin brands use general, auto, pets, home, food-cooking) are for spots that ask for a topic. Examples, are for spots that ask for a topic. No spot asks for one yet.

**What goes where**

- **Bottom row (three cards):** Awin cards, each a different brand, moving on each page view. On every 3rd view the row is three random books instead. Books and Awin are never mixed in one row.
- **Shop banner:** a Bookshop banner ("Beehive Guide Bookshop", linking to `affiliate.shopUrl`) comes up in the same rotation as the Follow banners. Its weight is `followWeights.Bookshop` (0 or missing turns it off).
- **Top of page:** a Follow banner (Instagram, YouTube or Threads, weighted) on every 5th view, otherwise a wide Awin banner.
- **Town pages:** the mid-page spot sits above Growing Info. It gets a wide Awin banner without logo-only ads, a Follow banner, or on some views a row of three books. When it shows books, the bottom row is Awin, so books don't repeat. It shows on phones too; a book row shows just one book there.
- **Sidebar on posts:** on alternate views a tall Awin card, otherwise a featured book.
- **Text links:** off (`textPageShare` is 0). When on, they show every Nth view, skip brands already on the page, and brands with pictures come up only every fifth time.
- A sponsor never appears twice on one page, and each visitor's page-view count (kept in the browser) drives the rotation.

**Turning ads off**

- Add `"disabled": true` to any book, picture or text link (set it back to `false` or delete it to bring it back).
- To switch off every ad from one Awin brand, put its name in `disabledBrands` in `config/awin.json`, like `["Ottocast"]`.
- `affiliate.mode` in `config/site.json` turns all the affiliate ads off or on.

**Adding an Awin sponsor**

Use `scripts/add-awin-sponsor.js` (`npm run add-awin --`). It does the checkable steps the same way every time, so they don't depend on anyone's memory:

```
npm run add-awin -- --brand "Kings Camo" --advertiser 116187 \
  --creative s=3912506,q=517026 --creative s=3912505,q=517026
```

Before running it:

1. **Join check.** The program must show as joined in Awin (Advertisers, then My Programmes). Never add one that's pending.
2. **Creatives list.** Open `https://ui.awin.com/awin/affiliate/3149357/my-creative/advertiser/<advertiser ID>`. If Awin shows a sign-in page, sign in yourself.
3. **Read `s` and `q` for each creative.** Click **View Details** and read the code box: `cread.php?s=<s>&v=<advertiser ID>&q=<q>&r=3149357`. Copy Code only says "Copied" and shows nothing. Read `q` on every creative; don't assume it matches the others.
4. **Look at each picture** (the contact sheet step, still by hand). Skip anything with a date, a sale or a code, seasonal art such as turkey season ads, and AI-made images. Sponsors are evergreen only.

What the script does:

1. Downloads each picture, reads its pixel size and file size, and refuses pictures of 150 KB or more.
2. Picks the shape by size: 728x90 or 970x90 is `banner` (top bar), 300x250 is `side` and 160x600 is `tall`. Side and tall are `bare`, because art with its own text carries its message without the card text under it. Any other size is refused. `box` cards are only for a picture with no text of its own, or a logo card (`logo=1`, `logoWidth`) with `--copy "Title|Line|Button"`. Never `bare` on a box, since bare hides the card text.
3. Test-clicks each link. A link that lands on the advertiser's site sets `verified` true. If it can't reach Awin it leaves `verified` false and says so; test-click it in a browser before changing that.
4. Sets `alt` to the brand name (like "Kings Camo"), adds the brand to `brandTopics` (default `general`, or `--topics`), and with `--weight N` to `brandWeights`.
5. Backs up `awin.json` to `build/`, adds the entries, checks that the JSON loads (and puts the backup back if not), then runs `npm run check-ads`.

If the computer can't reach Awin's servers, the script can't download pictures. Open each picture's `a1.awin1.com/ads/awin/...` address in a browser, run `performance.getEntriesByType('navigation')[0].encodedBodySize` there, and add `width=W,height=H,kb=N` to that `--creative`.

Exceptions you choose: add `shape=banner|side|tall|box` to a `--creative` to allow a size or file size the script normally refuses (for example the Kings Camo 468x60 in the top bar, `shape=banner`). The script prints a note when it does. Use `--dry-run` to see what would change without writing anything, and `--skip-check` to skip check-ads. Don't deploy until told.

**Dates and broken ads**

- For an expiring Awin promo (a sale or code), add `"ends": "2026-12-31"` (YYYY-MM-DD) to that picture or text link. Books can use it too, but rarely need it. It stops showing after that date, both in the build and in the visitor's browser, so a promo ends on its day even without a deploy.
- Each page's "Updated" date comes from `build/page-dates.json`, which stores a fingerprint of each page and the date it last changed. All dates use Utah time (America/Denver), whatever time zone the build runs in, so a build on a UTC computer in the evening still stamps the Utah date.
- `npm run check-ads` tests every book (Bookshop widget) and every Awin picture and link. It writes the broken ones to `config/ads-broken.json`, and the build leaves them out. `npm run deploy` runs it first. If the network is down it changes nothing.
- In the browser, a picture that fails to load, or a book whose widget never draws, hides its own ad.
- Awin also emails when an advertiser ends a partnership. Remove that brand's pictures from `awin.json`.

## Ads and Tag Manager

- **Current setup:** AdSense isn't approved and isn't expected to be, so `ads.mode` is `"off"`. The ad spots show affiliate ads and Follow banners instead (see Bookshop and Awin above). The AdSense `client`, `slots` and unit IDs below stay saved in case that changes: set `ads.mode` back to `"on"` and AdSense takes any spot that has a slot ID, with affiliate ads filling the rest. The cookie box asks about ads only while AdSense is on.

- `ads` in `config/site.json` sets the ad mode: `"off"` (no ads), `"setup"` (gray placeholders where ads will go) or `"on"` (Google AdSense). `client` is the AdSense publisher ID (`ca-pub-...`), and each spot under `slots` needs its ad unit's slot ID before it shows.
- The AdSense script (`adsbygoogle.js`) loads through Google Tag Manager (`gtm` in `config/site.json`), not from the build. In Tag Manager it's a Custom HTML tag with the All Pages trigger and "No additional consent required." AdSense reads the visitor's privacy choices itself.
- Town page ads (AdSense): the main ad (`town-middle`) goes above Growing Info on every town page, and the optional one (`town-lower`) below the Sources list. The rules are `TOWN_AD_RULES` in `10_pages.js`.
- `static/ads.txt` lists the AdSense account and is copied to the site root.
- AdSense ad units, made and waiting for site approval. To turn ads on, put each ID in its spot under `slots` in `config/site.json`. Spots ending in `-resp` also show on phones.

  | Spot                 | Shape      | Slot ID    |
  | -------------------- | ---------- | ---------- |
  | `home-top-resp`      | Horizontal | 8059604717 |
  | `town-top-resp`      | Horizontal | 9852740521 |
  | `town-middle`        | Horizontal | 6746523046 |
  | `town-lower`         | Horizontal | 5433441375 |
  | `home-bottom-1-resp` | Square     | 6143887815 |
  | `home-bottom-2`      | Square     | 5692461678 |
  | `home-bottom-3`      | Square     | 4217270460 |
  | `town-bottom-1-resp` | Square     | 9480497592 |
  | `town-bottom-2`      | Square     | 6651862118 |
  | `town-bottom-3`      | Square     | 7265397797 |
  | `blog-top-resp`      | Horizontal | 3088069357 |
  | `blog-bottom-1-resp` | Square     | 5679619855 |
  | `blog-bottom-2`      | Square     | 4366538180 |
  | `blog-bottom-3`      | Square     | 4438690370 |
  | `post-top-resp`      | Horizontal | 3125608708 |
  | `post-bottom-1-resp` | Square     | 5934770729 |
  | `post-bottom-2`      | Square     | 9499445361 |
  | `post-bottom-3`      | Square     | 1995525710 |
  | `post-side`          | Square     | 5313235459 |

  Test units, not used: Test Horizontal 8285554161, Test Square 1654686306, Test 2482563146.
- With `consentBanner` on, the privacy defaults load in the head before Tag Manager, so every Google tag starts with analytics and ad cookies off until the visitor picks.

## Build

```sh
npm run build
```

This runs every step and rewrites `build/` and `public/`. It takes about 30 seconds.

To rebuild only the pages after changing a template or `config/site.json`:

```sh
npm run pages
```

To build a few pages somewhere else for testing:

```sh
node scripts/10_pages.js --out test-run Kanab Moab "Cedar City"
```

## Preview

Install the Firebase tools once:

```sh
npm install -g firebase-tools
firebase login
```

Then run:

```sh
npm run serve
```

Open the address it prints, usually [http://localhost:5000](http://localhost:5000).

## Deploy

1. The Firebase project is `beehiveguide-1847` (set in `.firebaserc`). Until the domain is connected, the site is at https://beehiveguide-1847.web.app.
2. One time only: set `url` in `config/site.json` to the site's address, such as `https://example.org`, with no slash at the end. The sitemap needs it.
3. Run:

   ```sh
   npm run deploy
   ```

This builds the site, rebuilds the pages with links that leave off ".html" (Firebase serves `kanab.html` at `/communities/kanab`), uploads `public/` to Firebase Hosting, then rebuilds the pages with ".html" links again so they still work when you open them on this computer.
