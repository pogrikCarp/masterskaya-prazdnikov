import assert from "node:assert/strict";

// Mutations are deliberately restricted to an isolated local test database/server.
const base = process.env.SEASONAL_TEST_URL ?? "http://127.0.0.1:3017";
assert.ok(["localhost", "127.0.0.1"].includes(new URL(base).hostname));
const login = await fetch(`${base}/api/admin/login`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    username: process.env.SEASONAL_TEST_USERNAME,
    password: process.env.SEASONAL_TEST_PASSWORD,
  }),
});
assert.equal(login.status, 200);
const cookie = login.headers.get("set-cookie").split(";")[0];
const request = (
  path,
  method = "GET",
  body,
  authorized = true,
  extraHeaders = {},
) =>
  fetch(base + path, {
    method,
    redirect: "manual",
    headers: {
      "Content-Type": "application/json",
      ...(authorized ? { cookie } : {}),
      ...extraHeaders,
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
const read = async () => {
  const response = await request("/api/admin/new-year");
  assert.equal(response.status, 200);
  return response.json();
};
const original = await read();
const fixtures = [];
try {
  for (const method of ["GET", "PUT", "PATCH"])
    assert.equal(
      (
        await request(
          "/api/admin/new-year",
          method,
          method === "GET" ? undefined : {},
          false,
        )
      ).status,
      401,
    );
  assert.equal(
    (await request("/admin/new-year/preview", "GET", undefined, false)).status,
    307,
  );
  let settings = original;
  if (settings.enabled) {
    const response = await request("/api/admin/new-year", "PATCH", {
      revision: settings.revision,
      enabled: false,
    });
    assert.equal(response.status, 200);
    settings = await response.json();
  }
  assert.equal(
    (await request("/new-year-2027", "GET", undefined, false)).status,
    404,
  );
  assert.ok(
    !(await (await request("/", "GET", undefined, false)).text()).includes(
      'data-testid="new-year-banner"',
    ),
  );
  assert.ok(
    !(
      await (await request("/sitemap.xml", "GET", undefined, false)).text()
    ).includes("/new-year-2027"),
  );
  assert.equal((await request("/admin/new-year/preview")).status, 200);

  const fixtureResponse = await request("/api/admin/animators", "POST", {
    name: "Seasonal test fixture",
    imageUrl: "/new-year-2027/grinch.webp",
    pricePerHour: 1234,
    active: true,
    popular: false,
  });
  assert.equal(fixtureResponse.status, 200);
  const fixture = await fixtureResponse.json();
  fixtures.push(fixture.id);
  const edited = structuredClone(settings.content);
  edited.bannerTitle = "Новогодние программы — проверка";
  edited.priceRows[0].two[0] = 11234;
  edited.characters = [
    {
      id: "linked-test",
      name: "Связанный герой",
      imageUrl: "/new-year-2027/character-elf.webp",
      animatorId: fixture.id,
      active: true,
    },
  ];
  const saved = await request(
    "/api/admin/new-year",
    "PUT",
    {
      revision: settings.revision,
      content: edited,
    },
    true,
    { Origin: base },
  );
  assert.equal(saved.status, 200);
  settings = await saved.json();
  assert.equal(
    settings.enabled,
    false,
    "saving content must not implicitly publish it",
  );
  assert.equal(
    (
      await request("/api/admin/new-year", "PATCH", {
        revision: settings.revision - 1,
        enabled: true,
      })
    ).status,
    409,
  );
  assert.equal(
    (
      await request("/api/admin/new-year", "PATCH", {
        revision: settings.revision,
        enabled: "false",
      })
    ).status,
    400,
  );
  assert.equal(
    (
      await request(
        "/api/admin/new-year",
        "PATCH",
        { revision: settings.revision, enabled: true },
        true,
        { Origin: "https://untrusted.example" },
      )
    ).status,
    403,
  );
  const bad = structuredClone(edited);
  bad.priceRows[0].two[0] = -10;
  assert.equal(
    (
      await request("/api/admin/new-year", "PUT", {
        revision: settings.revision,
        content: bad,
      })
    ).status,
    400,
  );
  const enabled = await request("/api/admin/new-year", "PATCH", {
    revision: settings.revision,
    enabled: true,
  });
  assert.equal(enabled.status, 200);
  settings = await enabled.json();
  const live = await request("/new-year-2027", "GET", undefined, false);
  assert.equal(live.status, 200);
  const html = await live.text();
  assert.ok(html.includes("11 234"));
  assert.ok(html.includes('alt="Связанный герой"'));
  assert.ok(html.includes('data-testid="new-year-page"'));
  const homepage = await (await request("/", "GET", undefined, false)).text();
  assert.ok(homepage.includes('data-testid="new-year-banner"'));
  assert.ok(homepage.includes(edited.bannerTitle));
  assert.ok(
    (
      await (await request("/sitemap.xml", "GET", undefined, false)).text()
    ).includes("/new-year-2027"),
  );
  await request("/api/admin/animators", "PUT", {
    id: fixture.id,
    active: false,
  });
  assert.ok(
    !(
      await (await request("/new-year-2027", "GET", undefined, false)).text()
    ).includes('alt="Связанный герой"'),
  );
  const disabled = await request("/api/admin/new-year", "PATCH", {
    revision: settings.revision,
    enabled: false,
  });
  assert.equal(disabled.status, 200);
  settings = await disabled.json();
  assert.deepEqual(
    settings.content,
    edited,
    "turning off must preserve all saved data",
  );
  assert.equal(
    (await request("/new-year-2027", "GET", undefined, false)).status,
    404,
    "previously published URL must not remain cached",
  );
  assert.ok(
    !(await (await request("/", "GET", undefined, false)).text()).includes(
      'data-testid="new-year-banner"',
    ),
  );
  const secondAdmin = settings.revision;
  const empty = { ...edited, programs: [] };
  const draft = await request("/api/admin/new-year", "PUT", {
    revision: settings.revision,
    content: empty,
  });
  assert.equal(draft.status, 200);
  settings = await draft.json();
  assert.equal(
    (
      await request("/api/admin/new-year", "PATCH", {
        revision: settings.revision,
        enabled: true,
      })
    ).status,
    400,
  );
  assert.equal(
    (
      await request("/api/admin/new-year", "PUT", {
        revision: secondAdmin,
        content: original.content,
      })
    ).status,
    409,
  );
  const catalog = await (await request("/api/admin/animators")).json();
  assert.equal(
    catalog.find((a) => a.id === fixture.id).pricePerHour,
    1234,
    "seasonal prices must not modify catalog prices",
  );
  console.log(
    "PASS: auth, protected preview, publication gate, DB edits, revisions, validation, sitemap, catalog links, immediate disable and data preservation",
  );
} finally {
  for (const id of fixtures)
    await request(`/api/admin/animators?id=${id}`, "DELETE");
  let latest = await read();
  if (latest.enabled) {
    await request("/api/admin/new-year", "PATCH", {
      revision: latest.revision,
      enabled: false,
    });
    latest = await read();
  }
  const restored = await request("/api/admin/new-year", "PUT", {
    revision: latest.revision,
    content: original.content,
  });
  assert.equal(restored.status, 200);
  if (original.enabled) {
    latest = await read();
    assert.equal(
      (
        await request("/api/admin/new-year", "PATCH", {
          revision: latest.revision,
          enabled: true,
        })
      ).status,
      200,
    );
  }
}
