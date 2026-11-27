import styles from "./floating-whatsapp.module.css";

export function FloatingWhatsApp({ contactPage = false }: { contactPage?: boolean }) {
  return <a
    className={`${styles.button}${contactPage ? ` ${styles.contactPage}` : ""}`}
    href="https://wa.me/393713991692?text=Ciao%20Flight%20P.R.%2C%20vorrei%20maggiori%20informazioni."
    target="_blank"
    rel="noopener noreferrer"
    aria-label="Scrivici su Whatsapp"
  >
    <span className={styles.label} aria-hidden="true">Scrivici su Whatsapp</span>
    <span className={styles.icon} aria-hidden="true"/>
  </a>;
}
