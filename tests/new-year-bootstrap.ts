import "dotenv/config";
import assert from "node:assert/strict";
import type { Prisma } from "@prisma/client";
import prisma from "../lib/prisma";
import { prepareNewYearModule } from "../features/new-year/bootstrap";
import { parseNewYearContent } from "../features/new-year/validation";
import { NEW_YEAR_KEY } from "../features/new-year/types";

async function main() {
  const databaseUrl = new URL(process.env.DATABASE_URL ?? "");
  assert.ok(
    ["127.0.0.1", "localhost"].includes(databaseUrl.hostname),
    "Use the isolated local database only",
  );
  const backup = await prisma.seasonalModule.findUnique({
    where: { key: NEW_YEAR_KEY },
  });
  try {
    await prisma.seasonalModule.deleteMany({ where: { key: NEW_YEAR_KEY } });
    const initial = await prepareNewYearModule();
    assert.equal(
      initial.enabled,
      true,
      "first deployment activates the approved campaign",
    );
    assert.equal(parseNewYearContent(initial.content).programs.length, 3);
    assert.deepEqual(
      await prepareNewYearModule(),
      initial,
      "repeated deployment does not overwrite the campaign",
    );
    const edited = parseNewYearContent(initial.content);
    edited.bannerTitle = "Сохранённые правки заказчика";
    const disabled = await prisma.seasonalModule.update({
      where: { key: NEW_YEAR_KEY },
      data: {
        enabled: false,
        content: edited as unknown as Prisma.InputJsonValue,
        revision: { increment: 1 },
      },
    });
    assert.deepEqual(
      await prepareNewYearModule(),
      disabled,
      "deployment must not re-enable a disabled module or overwrite edits",
    );
    console.log(
      "PASS: first deployment, catalog-aware defaults, idempotency, preserved edits and preserved off switch",
    );
  } finally {
    await prisma.seasonalModule.deleteMany({ where: { key: NEW_YEAR_KEY } });
    if (backup)
      await prisma.seasonalModule.create({
        data: { ...backup, content: backup.content as Prisma.InputJsonValue },
      });
  }
}

main()
  .catch((error) => {
    console.error(
      error instanceof Error ? error.message : "Bootstrap test failed",
    );
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
