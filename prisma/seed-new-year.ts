import "dotenv/config";
import prisma from "../lib/prisma";
import { prepareNewYearModule } from "../features/new-year/bootstrap";

prepareNewYearModule()
  .then((module) => {
    console.log(
      `Новогодний модуль подготовлен. Состояние: ${module.enabled ? "включён" : "выключен"}. Существующие настройки сохранены.`,
    );
  })
  .catch(() => {
    console.error(
      "Не удалось подготовить новогодний модуль. Развёртывание остановлено.",
    );
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
