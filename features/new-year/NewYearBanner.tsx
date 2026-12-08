import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/app/site/components/Icon";
import { NEW_YEAR_PATH, type NewYearContent } from "./types";
import styles from "./NewYear.module.css";

export default function NewYearBanner({
  content,
}: {
  content: NewYearContent;
}) {
  return (
    <Link
      href={NEW_YEAR_PATH}
      prefetch={false}
      className={styles.banner}
      data-testid="new-year-banner"
    >
      <span className={styles.bannerCopy}>
        <span className={styles.eyebrow}>Время новогодних чудес</span>
        <strong>{content.bannerTitle}</strong>
        <span>{content.bannerText}</span>
      </span>
      <span className={styles.bannerArrow}>
        <Icon name="arrow" />
      </span>
      <span className={styles.bannerPhoto}>
        <Image
          src={content.bannerImageUrl}
          alt=""
          fill
          sizes="(max-width: 600px) 130px, 190px"
        />
      </span>
    </Link>
  );
}
