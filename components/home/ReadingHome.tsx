import Hero from "./Hero";
import HomeSections from "./HomeSections";
import styles from "./Reading.module.css";

export default function ReadingHome({
  originalTypography = false,
}: {
  originalTypography?: boolean;
}) {
  return (
    <div className={`${styles.base} ${styles.minimal} ${originalTypography ? "" : styles.reading}`}>
      <Hero statsLayout="inline" localSectionLinks />
      <div className={styles.minimalSections}>
        <HomeSections reading={!originalTypography} />
      </div>
    </div>
  );
}
