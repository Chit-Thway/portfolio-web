import assert from "node:assert/strict";
import test from "node:test";

async function render(path = "/") {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request(new URL(path, "http://localhost"), {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

function assertReadableText(html, label) {
  const text = html.replace(/<[^>]*>/g, " ").replace(/&(?:\w+|#\d+|#x[\da-f]+);/gi, " ");
  assert.match(text.trim(), /\p{L}/u, `${label} must contain readable text`);
}

test("server-renders the completed portfolio", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  const headEnd = html.indexOf("</head>");
  assert.ok(headEnd > -1);
  const head = html.slice(0, headEnd);
  assert.match(
    html,
    /<title>CHIT THWAY \| Software Engineer, Quality Assurance &amp; Troubleshooting<\/title>/,
  );
  assert.match(
    head,
    /<link rel="canonical" href="https:\/\/chitthwayportfolio\.com"\/?>/,
  );
  assert.match(
    head,
    /<meta property="og:url" content="https:\/\/chitthwayportfolio\.com"\/?>/,
  );
  assert.match(
    head,
    /<meta property="og:image" content="https:\/\/chitthwayportfolio\.com\/portfolio-social-card\.jpg\?v=2"\/?>/,
  );
  // Link previews must describe the same role as the hero.
  for (const tag of ["og:title", "twitter:title"]) {
    assert.match(head, new RegExp(`"${tag}" content="CHIT THWAY \\| Software Engineer, Quality Assurance &amp; Troubleshooting"`));
  }
  assert.match(head, /<link rel="icon" href="\/favicon\.png" type="image\/png"\/?>/);
  assert.match(head, /<meta property="og:image:type" content="image\/jpeg"\/?>/);
  assert.match(head, /<meta property="og:image:width" content="1200"\/?>/);
  assert.match(head, /<meta property="og:image:height" content="627"\/?>/);
  const headings = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/g)];
  assert.equal(headings.length, 1, "Homepage must have one primary heading");
  assert.match(headings[0][0], /\bid=["']hero-title["']/);
  assertReadableText(headings[0][1], "Hero heading");
  assert.match(html, /Job Application Tracker/);
  assert.match(html, /Portfolio/);
  assert.match(html, /Live, evolving and very much mine/);
  assert.match(html, /Windows Support Diagnostic Toolkit/);
  assert.match(html, /Storage Insights &amp; Guided Cleanup/);
  assert.match(html, /Web Development &amp; QA Work/);
  assert.match(html, /Flagship product · Live/);
  assert.match(html, /Live product · Free account available/);
  assert.match(html, /save up to 10 applications/);
  assert.match(html, /src="\/chit-thway-portrait\.jpg\?v=14019d07"/);
  assert.match(html, /Jira Service Management Simulation/);
  assert.match(html, /Service-management simulation · Public/);
  assert.doesNotMatch(html, /\/_next\/image\?url=/);
  assert.match(html, /Skip to content/);
  assert.match(html, /application\/ld\+json/);
  assert.doesNotMatch(html, /href=["']#["']/i);
  assert.doesNotMatch(html, /href=["']\/visitor\/?["']/i);
  assert.doesNotMatch(html, /codex-preview|react-loading-skeleton/i);
  assert.doesNotMatch(html, new RegExp(["Ch", "ris"].join(""), "i"));
  assert.doesNotMatch(html, /dark-comedy game prototype/i);
});

test("renders the bounded portfolio navigation", async () => {
  const response = await render();
  const html = await response.text();

  assert.match(html, /href=["']#home["']/);
  assert.match(html, /href=["']#projects["']/);
  assert.match(html, />Projects</);
  assert.match(html, /href=["']#experience["']/);
  assert.match(html, />Experience</);
  assert.match(html, /href=["']\/diary\/["']/);
  assert.match(html, />Diary</);
  assert.match(html, /View Memoir/);
  assert.doesNotMatch(html, /aria-disabled=["']true["']/);
  assert.doesNotMatch(html, /href=["']#(?:skills|education|contact)["']/);
});

test("renders an accessible profile directory with readable bio content", async () => {
  const response = await render();
  const html = await response.text();

  assert.match(html, /Three files\. The useful context\./);
  assert.match(html, /role="tablist"/);
  assert.match(html, /aria-orientation="vertical"/);
  assert.match(html, /bio\.md/);
  assert.match(html, /education\.md/);
  assert.match(html, /location\.md/);
  assert.match(html, /id=["']profile-tab-bio["']/);
  assert.match(html, /aria-controls=["']profile-panel-bio["']/);
  const bioPanel = html.match(
    /<div\b[^>]*\bid=["']profile-panel-bio["'][^>]*>([\s\S]*?)<\/dl>/,
  );
  assert.ok(bioPanel, "Initial bio panel and its facts must be server-rendered");
  assert.match(bioPanel[0], /role=["']tabpanel["']/);
  assert.match(bioPanel[0], /aria-labelledby=["']profile-tab-bio["']/);
  const bioCopy = bioPanel[1].match(
    /<h3\b[^>]*>([\s\S]*?)<\/h3>\s*<p\b[^>]*>([\s\S]*?)<\/p>/,
  );
  assert.ok(bioCopy, "Bio must include a heading and summary");
  assertReadableText(bioCopy[1], "Bio heading");
  assertReadableText(bioCopy[2], "Bio summary");
  for (const label of ["Focus", "Method", "Status"]) {
    const fact = bioPanel[1].match(
      new RegExp(`<dt>${label}</dt>\\s*<dd\\b[^>]*>([\\s\\S]*?)</dd>`),
    );
    assert.ok(fact, `Bio must include the ${label} fact`);
    assertReadableText(fact[1], `Bio ${label}`);
  }
  assert.match(html, /role="tabpanel"/);
  assert.doesNotMatch(html, /C:\\portfolio|Hello, World/i);
});

test("renders the Milestone 4 experience and technology evidence", async () => {
  const response = await render();
  const html = await response.text();

  assert.match(html, /Work shaped by real users\./);
  assert.match(html, /Tools I use in context\./);
  assert.match(html, /Crown Events and Conferences/);
  assert.match(html, /Concise Digital/);
  assert.match(html, /4LifeSkills/);

  const currentRole = html.indexOf("January 2023 – Present");
  const webInternship = html.indexOf("April 2026 – June 2026");
  const learningInternship = html.indexOf("November 2025 – December 2025");
  assert.ok(currentRole >= 0 && currentRole < webInternship);
  assert.ok(webInternship < learningInternship);

  assert.match(html, /Application development/);
  assert.match(html, /Support and quality/);
  assert.match(html, /Platforms and delivery/);
  assert.match(html, /PowerShell/);
  assert.match(html, /PostgreSQL/);
  assert.match(html, /Pause motion/);
  assert.match(html, /aria-pressed=["']false["']/);
  assert.match(html, /data-direction=["']left["']/);
  assert.match(html, /data-direction=["']right["']/);
});

test("renders the Outside the IDE photo stack", async () => {
  const response = await render();
  const html = await response.text();

  assert.match(html, /Outside the IDE/);
  assert.match(html, /A life beyond the screen\./);
  assert.match(html, /Socials/);
  assert.match(html, /Travel/);
  assert.match(html, /Gaming/);
  assert.match(html, /Eating out/);
  assert.match(html, /Click to cycle/);
  assert.match(html, /aria-label=["']Show next photo: Socials["']/);
  assert.match(html, /aria-label=["']Choose an interest["']/);
  assert.match(html, /aria-live=["']polite["']/);
  assert.match(html, /src=["']\/life-beyond-screen\/socials-2\.webp["']/);
});

test("renders the Milestone 6 public GitHub activity and contact actions", async () => {
  const response = await render();
  const html = await response.text();

  assert.match(html, /Recent works/);
  assert.match(html, /data-github-source=["']public-events["']/);
  assert.match(html, /Loading recent public activity/);
  assert.match(html, /Activity cells use recent public GitHub events and authored commits only/);
  assert.match(html, /href=["']https:\/\/github\.com\/Chit-Thway["']/);
  assert.match(html, /Let’s solve something useful\./);
  assert.match(html, /id=["']contact["']/);
  assert.match(html, /href=["']mailto:chitthway67@gmail\.com["']/);
  assert.match(html, /linkedin\.com\/in\/chit-thway-197241332/);
  assert.match(html, /Review public repositories/);
  const resumeLinks = [...html.matchAll(/<a\b[^>]*href=["']\/chit-thway-resume\.pdf["'][^>]*>[\s\S]*?<\/a>/g)];
  const resumeTriggers = resumeLinks.filter(([link]) => /aria-haspopup=["']dialog["']/.test(link));
  assert.equal(resumeTriggers.length, 2);
  for (const [link] of resumeTriggers) assert.doesNotMatch(link, /\bdownload(?:\s|=|>)/);
  assert.match(html, /<dialog\b[^>]*aria-labelledby=/);
  assert.match(html, /<strong\b[^>]*>Resume<\/strong>/);
  assert.match(html, /Full screen/);
  assert.match(html, /aria-label=["']Close résumé["']/);
  assert.ok(resumeLinks.some(([link]) => /\bdownload(?:\s|=|>)/.test(link)));
  assert.match(html, /View résumé/);
  assert.match(html, /View PDF/);
});

test("groups selected projects, QA case studies and achievements into separate sections", async () => {
  const response = await render();
  const html = await response.text();

  for (const slug of [
    "have-you-tried-restarting",
    "portfolio-v2",
    "job-application-tracker",
    "windows-support-toolkit",
    "windows-storage-extension",
    "concise-digital-work",
    "jobtracker-qa-portfolio",
    "jira-service-management",
  ]) {
    assert.match(html, new RegExp(`href=["']/projects/${slug}/["']`));
    assert.match(html, new RegExp(`aria-label=["']View [^"']+ case study["']`));
  }

  assert.doesNotMatch(html, /href=["']\/projects\/quick-fire-questions\/["']/);
  assert.doesNotMatch(html, /Explore case study|View repository/i);
  assert.ok(html.indexOf("Have You Tried Restarting?") < html.indexOf("Job Application Tracker"));
  assert.ok(html.indexOf("Portfolio Web") < html.indexOf("Jira Service Management Simulation"));
  assert.ok(html.indexOf("Jira Service Management Simulation") < html.indexOf("View more"));
  assert.ok(html.indexOf("View more") < html.indexOf("Windows Support Diagnostic Toolkit"));
  assert.ok(html.indexOf("Windows Support Diagnostic Toolkit") < html.indexOf("Storage Insights &amp; Guided Cleanup"));
  assert.match(html, /<details[^>]*class=["'][^"']*projectExpansion[^"']*["'][^>]*>/);

  assert.match(html, /Selected projects showing how I build, investigate and support software\./);
  assert.match(html, /id=["']qa["']/);
  assert.match(html, /id=["']qa-title["']/);
  assert.match(html, /QA work/);
  assert.match(html, /Quality Assurance\s+Portfolios/);

  const projectsSectionStart = html.indexOf('id="projects"');
  const achievementsSectionStart = html.indexOf('id="achievements"');
  const qaSectionStart = html.indexOf('id="qa"');
  const experienceSectionStart = html.indexOf('id="experience"');

  assert.ok(projectsSectionStart > -1);
  assert.ok(achievementsSectionStart > projectsSectionStart);
  assert.ok(qaSectionStart > achievementsSectionStart);
  assert.ok(experienceSectionStart > qaSectionStart);

  const projectsSectionHtml = html.slice(projectsSectionStart, achievementsSectionStart);
  const achievementsSectionHtml = html.slice(achievementsSectionStart, qaSectionStart);
  const qaSectionHtml = html.slice(qaSectionStart, experienceSectionStart);

  assert.match(qaSectionHtml, /href=["']\/projects\/concise-digital-work\/["']/);
  assert.match(qaSectionHtml, /href=["']\/projects\/jobtracker-qa-portfolio\/["']/);
  assert.doesNotMatch(projectsSectionHtml, /href=["']\/projects\/concise-digital-work\/["']/);
  assert.doesNotMatch(projectsSectionHtml, /href=["']\/projects\/jobtracker-qa-portfolio\/["']/);
  assert.match(html, /href="#achievements">Achievements<\/a>/);
  assert.match(achievementsSectionHtml, /href="\/projects\/ervei\/"/);
  assert.match(achievementsSectionHtml, /two-week hackathon with a \$40,000\+ event prize pool/);
  assert.doesNotMatch(projectsSectionHtml, /href="\/projects\/ervei\/"/);
  assert.doesNotMatch(qaSectionHtml, /href="\/projects\/ervei\/"/);
  assert.match(achievementsSectionHtml, /href="\/projects\/yorokobi-kitchen\/"/);
  assert.ok(achievementsSectionHtml.indexOf("/projects/ervei/") < achievementsSectionHtml.indexOf("/projects/yorokobi-kitchen/"));
  assert.doesNotMatch(projectsSectionHtml, /href="\/projects\/yorokobi-kitchen\/"/);

  for (const slug of [
    "have-you-tried-restarting",
    "portfolio-v2",
    "job-application-tracker",
    "windows-support-toolkit",
    "windows-storage-extension",
    "jira-service-management",
  ]) {
    assert.match(projectsSectionHtml, new RegExp(`href=["']/projects/${slug}/["']`));
    assert.doesNotMatch(qaSectionHtml, new RegExp(`href=["']/projects/${slug}/["']`));
  }
});

test("renders the Yorokobi Kitchen case study with ordering screens and demo link", async () => {
  const response = await render("/projects/yorokobi-kitchen");
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /Yorokobi Kitchen ordering screens, slide 1 of 3/);
  assert.match(html, /href="\/projects\/yorokobi-kitchen\/yorokobi-ordering-screens\.pdf" download/);
  assert.match(html, /href="https:\/\/yorokobi-kitchen-demo\.vercel\.app"/);
  assert.doesNotMatch(html, /sakura-qr-ordering/);
});

test("renders the ERVEI video, journey, pitch and standard case study in order", async () => {
  const response = await render("/projects/ervei");
  assert.equal(response.status, 200);
  const html = await response.text();
  const orderedContent = [
    'src="/projects/ervei/demonstration.mp4"',
    'class="case-hero"',
    'data-project-journey="true"',
    'aria-label="ERVEI hackathon pitch slide viewer"',
    "What the project demonstrates",
  ];
  let previousIndex = -1;
  for (const content of orderedContent) {
    const index = html.indexOf(content);
    assert.ok(index > previousIndex, `Expected ${content} after the preceding content`);
    previousIndex = index;
  }
  assert.match(html, /href="\/projects\/ervei\/ervei-pitch\.pdf" download/);
  assert.match(html, /ERVEI hackathon pitch, slide 1 of 10/);
  assert.match(html, /data-project-journey="true"[^>]*>\s*<button[^>]*\sdisabled(?:=|\s|>)/);
  assert.doesNotMatch(html, /data-journey-kind|\$10,000/);
});

test("renders the Portfolio and Diary companion case studies in order", async () => {
  const response = await render("/projects/portfolio-v2");
  assert.equal(response.status, 200);
  const html = await response.text();

  assert.match(html, /yes, you are looking at it\.\.\./);
  assert.match(html, /Portfolio website case study, slide 1 of 6/);
  assert.match(html, /Portfolio-Case-Study\.pptx/);
  assert.match(html, /The Diary deserves its own little detour\./);
  assert.match(html, /Portfolio Diary case study, slide 1 of 6/);
  assert.match(html, /Portfolio-Diary-Case-Study\.pptx/);
  assert.match(html, /How this project grew/);
  assert.match(html, /How this portfolio grew/);
  assert.match(html, /data-journey-kind="problem"/);
  assert.match(html, /data-journey-kind="solution"/);
  assert.match(html, /LinkedIn could not keep the evidence together/);
  assert.match(html, /Initial Problem/);
  assert.match(html, /Give every project one complete home/);
  assert.match(html, /First idea/);
  assert.doesNotMatch(html, /The evidence was scattered/);
  assert.match(html, /Create layers of information/);
  assert.match(html, /data-journey-highlight="true"/);
  assert.match(html, /Unexpected idea/);
  assert.match(html, /The personal section became a Diary/);
  assert.match(html, /Professional work and personality can coexist/);
  assert.match(html, /Content structure matters as much as visual design/);
  assert.match(html, /aria-label="Open the Diary \(opens in a new tab\)"/);
  assert.doesNotMatch(html, /data-journey-kind="decision"/);
  assert.ok(html.indexOf('class="case-hero"') < html.indexOf('data-project-journey="true"'));
  assert.ok(html.indexOf("The Diary deserves its own little detour.") < html.indexOf("Technology architecture"));
  assert.ok(html.indexOf("Portfolio website case study") < html.indexOf("Portfolio Diary case study"));
});

test("renders the Windows toolkit video and simple setup", async () => {
  const response = await render("/projects/windows-support-toolkit");
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /data-portfolio-version="2"/);
  assert.match(html, /href="mailto:chitthway67@gmail\.com"/);
  assert.doesNotMatch(html, /href="\/projects\/quick-fire-questions\/"/);
  assert.match(html, /Windows Support Diagnostic Toolkit/);
  assert.match(html, /\/projects\/windows-support-toolkit\/demonstration\.mp4/);
  assert.match(html, /A simple first run/);
  assert.match(html, /python -m dashboard/);
  assert.match(html, /data-repository-link="true"/);
  assert.match(html, /<track[^>]*\sdefault(?:=|\s|>)/i);
  assert.match(html, /Technology architecture/);
  assert.match(html, /Read-only Windows evidence pipeline/);
  assert.match(html, /PowerShell/);
  assert.match(html, /Pytest/);
  assert.match(html, /How this toolkit grew/);
  assert.match(html, /Initial Problem/);
  assert.match(html, /First idea/);
  assert.match(html, /Make Windows evidence understandable/);
  assert.match(html, /Collect, validate, explain/);
  assert.match(html, /A local support workflow/);
  assert.doesNotMatch(html, /data-journey-link="true"/);
  assert.ok(html.indexOf("Technology architecture") < html.indexOf("What the project demonstrates"));
  assert.ok(html.indexOf("Other projects") < html.indexOf("demonstration.mp4"));
});

test("renders the Windows storage extension with a simple run and process tree", async () => {
  const response = await render("/projects/windows-storage-extension");
  assert.equal(response.status, 200);
  const html = await response.text();

  assert.match(html, /Storage Insights &amp; Guided Cleanup/);
  assert.match(html, /\/projects\/windows-storage-extension\/demonstration\.mp4/);
  assert.match(html, /\/projects\/windows-storage-extension\/demonstration\.vtt/);
  assert.match(html, /43 second demonstration/);
  assert.match(html, /Local storage evidence and guarded cleanup workflow/);
  assert.match(html, /non-overlapping drive accounting/i);
  assert.match(html, /Recycle Bin only/);
  assert.match(html, /python -m storage/);
  assert.match(html, /selected-drive-report\.json/);
  assert.match(html, /selected-drive-file-types\.json/);
  assert.match(html, /Replace C:\\ with the drive you want to review/);
  assert.match(html, /storage-extension-v2-ui-polish/);
  assert.match(html, /data-project-journey="true"/);
  assert.match(html, /How this extension grew/);
  assert.match(html, /A warning without a next step/);
  assert.match(html, /Find old files/);
  assert.match(html, /Pivot to file types/);
  assert.match(html, /Unexpected idea/);
  assert.match(html, /Scan once, filter many times/);
  assert.match(html, /Guardrails cannot fix the wrong model/);
  assert.doesNotMatch(html, /data-journey-link="true"/);
});

test("renders the Jira slide viewer and presentation download", async () => {
  const response = await render("/projects/jira-service-management");
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /Kestrel Ridge IT Service Desk case study, slide 1 of 12/);
  assert.match(html, /Download presentation/);
  assert.match(html, /Kestrel-Ridge-JSM-Case-Study\.pptx/);
  assert.match(html, /aria-label="Show previous slide"/);
  assert.match(html, /aria-label="Show next slide"/);
  assert.match(html, /data-slide-counter="true"/);
  assert.ok(html.indexOf("Other projects") < html.indexOf("slide-1.webp"));
});

test("renders an honest in-progress page for Quick-Fire Questions", async () => {
  const response = await render("/projects/quick-fire-questions");
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /Case study in progress/);
  assert.match(html, /No unfinished footage/);
  assert.match(html, /Timed multiplayer Roblox experience/);
  assert.match(html, /Roblox Studio/);
  assert.match(html, /Two-client testing/);
});

test("renders the public Job Tracker with its free plan and live actions", async () => {
  const response = await render("/projects/job-application-tracker");
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /\/projects\/job-application-tracker\/demonstration\.mp4/);
  assert.match(html, /Live · Public/);
  assert.match(html, /Up to 10 saved applications/);
  assert.match(html, /Solo Product Architect and Full-Stack Engineer/);
  assert.match(html, /View live project/);
  assert.match(html, /Explore public demo/);
  assert.match(html, /Get Chrome extension/);
  assert.match(html, /chromewebstore\.google\.com\/detail\/job-application-tracker-c\/ofeagkadonbdgjhdiobfdnmafhoknkig/);
  assert.match(html, /Available on Chrome Web Store/);
  assert.match(html, /myjobtracker\.com\.au\/demo/);
  assert.match(html, /More than 200 automated tests/);
  assert.match(html, /Secure production job-search platform/);
  assert.match(html, /ASP\.NET Core MVC/);
  assert.match(html, /PostgreSQL/);
  assert.match(html, /Azure App Service/);
  assert.match(html, /Chrome Manifest V3/);
  assert.match(html, /How this tracker grew/);
  assert.match(html, /Initial Problem/);
  assert.match(html, /First idea/);
  assert.match(html, /Lost track in a phone interview/);
  assert.match(html, /Unexpected idea/);
  assert.match(html, /Inspired idea/);
  assert.match(html, /myjobtracker\.com\.au\/settings/);
  assert.doesNotMatch(html, /azurewebsites\.net|Private QA|QA in progress/);
  assert.doesNotMatch(html, /pending review|awaiting (Google )?review|not publicly available yet/i);
  assert.ok(html.indexOf("Technology architecture") < html.indexOf("What the project demonstrates"));
  assert.doesNotMatch(html, /Private until launch|production hosting[^<]*not available|final application domain[^<]*not available/i);
  assert.doesNotMatch(html, /A simple first run/);
  assert.doesNotMatch(html, /Try it \/ 02/);
});

test("renders the QA report beside an in-page PDF viewer", async () => {
  const response = await render("/projects/concise-digital-work");
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /Sanitised QA and bug reporting portfolio sample/);
  assert.match(html, /Read the full report/);
  assert.match(html, /\/projects\/concise-digital-work\/QA_Bug_Report\.pdf/);
  assert.match(html, /<dialog/);
  assert.match(html, /report-page-6\.png/);
});

test("renders the JobTracker QA slide portfolio and living repository links", async () => {
  const response = await render("/projects/jobtracker-qa-portfolio");
  assert.equal(response.status, 200);
  const html = await response.text();

  assert.match(html, /JobTracker - QA Portfolio/);
  assert.match(html, /JobTracker QA Portfolio, slide 1 of 5/);
  assert.match(html, /\/projects\/jobtracker-qa-portfolio\/slide-5\.webp/);
  assert.match(html, /\/projects\/jobtracker-qa-portfolio\/JobTracker-QA-Portfolio\.pptx/);
  assert.match(html, /Bugs 02, 04 and 08/);
  assert.match(html, /Fixed and regression tested/);
  assert.match(html, /Browse all bug reports/);
  assert.match(html, /Read the QA strategy/);
  assert.match(html, /github\.com\/Chit-Thway\/job-application-tracker-qa/);
});

test("renders the unlisted visitor department with no-index metadata", async () => {
  const response = await render("/visitor");
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /You found the visitor department/);
  assert.match(html, /One anonymous browser profile counts once per Perth week/);
  assert.match(html, /No names, accounts or raw IP addresses are stored/);
  assert.match(html, /name="robots"[^>]*noindex/i);
  assert.doesNotMatch(html, /Sign in|Log in|Password/i);
});
test("renders the Milestone 7 Diary and keeps administration unlisted", async () => {
  const diaryResponse = await render("/diary");
  assert.equal(diaryResponse.status, 200);
  const diaryHtml = await diaryResponse.text();

  assert.match(diaryHtml, /<title>Diary \| CHIT THWAY<\/title>/);
  assert.match(diaryHtml, /Small moments, kept with intention\./);
  assert.match(diaryHtml, /Checking the Diary\./);
  assert.match(diaryHtml, /Latest entries/);
  assert.doesNotMatch(diaryHtml, /A personal archive, newest first\./);
  assert.doesNotMatch(diaryHtml, /href=["']\/login\/?["']/);

  const loginResponse = await render("/login");
  assert.equal(loginResponse.status, 200);
  const loginHtml = await loginResponse.text();

  assert.match(loginHtml, /<title>Private Entrance \| CHIT THWAY<\/title>/);
  assert.match(loginHtml, /name=["']robots["'][^>]*noindex/i);
  assert.match(loginHtml, /Admin passphrase/);
  assert.match(loginHtml, /Private entrance\./);

  const manageResponse = await render("/diary/manage");
  assert.equal(manageResponse.status, 200);
  const manageHtml = await manageResponse.text();

  assert.match(manageHtml, /<title>Diary Publisher \| CHIT THWAY<\/title>/);
  assert.match(manageHtml, /name=["']robots["'][^>]*noindex/i);
  assert.match(manageHtml, /Publish a moment\./);
  assert.match(manageHtml, /Checking the publishing session/);
});
