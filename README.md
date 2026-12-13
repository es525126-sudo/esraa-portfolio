# esraa-portfolio

Portfolio site for Esraa Salah (Junior Data Analyst), with a page per project.
Four of the five project pages hold a working dashboard that runs in the browser.

Plain HTML, CSS and JavaScript. No build step, no libraries, no network calls: it
runs on GitHub Pages as it is.

## Structure

    index.html                       the portfolio (home, about, skills, projects, certificates)
    assets/                          photos, certificate images, CV, dashboard images for the cards
    projects/project.css             shared style for the project pages
    projects/dash/dash.css|dash.js   the small chart library the live dashboards use
    projects/<project>/index.html    one page per project
    projects/<project>/data.js       the data the page's dashboard runs on
    files/                           the Power BI .pbix files offered for download
    .nojekyll                        serve the files as they are

Projects: sales-overview, performance-operations, titanic, global-health, travel-bop.

## The live dashboards

Each dashboard is plain JavaScript over a small data file exported from the Power BI
model, so the numbers are recalculated from the same tables with the same measure
logic as the report (sums, averages, divides, counts). The controls on each page
replace the report's slicers.

To change a dashboard, edit `projects/<project>/data.js` (the data) or the script at
the bottom of that project's `index.html` (the visuals).

Adding a query parameter `?poster=1` to a project URL hides everything but the
dashboard, which is how the card images in `assets/*-live.jpg` are rendered.

## Publish with GitHub Pages

1. Push this folder to the `main` branch of the repository.
2. Settings, Pages, Source: "Deploy from a branch", branch `main`, folder `/ (root)`.
3. The site appears at `https://<username>.github.io/<repo>/` in a minute or two.

## Keep the Vercel address working

The live site is currently on Vercel at esraa-salah-portfolio-five.vercel.app.
To serve this same content from the repository and keep that address, open the Vercel
project, connect it to this GitHub repository, and let it deploy `main`. After that,
every push updates the site.

## Adding another project

Copy a project folder, change the text in its `index.html`, add the screenshot or
data, and point a card on the home page at the new folder.
