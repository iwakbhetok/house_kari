import styles from '@/styles/Footer.module.css';
import Link from 'next/link';
import { FaFacebookF, FaInstagram, FaTiktok, FaLinkedin, FaYoutube } from "react-icons/fa";
import { useTranslation } from 'next-i18next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations'; 
import axios from 'axios';
import { useState, useEffect } from 'react';
import Image from 'next/image';

export async function getStaticProps({ locale }) {
  return {
    props: {
      ...(await serverSideTranslations(locale, ['common'])),
    },
  };
}

// POC: true = full-width image footer, false = standard footer
const FOOTER_FULL_IMAGE = true;

const Footer = () => { 
  const { t } = useTranslation('common');
  const [themeFooter, setThemeFooter] = useState(null);
  const [address, setAddress] = useState ([]);
  const [loading, setLoading] = useState(true);
  const [socialMedia, setSocialMedia] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch(`/api/theme-image`);
        const data = await response.json();
        setThemeFooter(data?.data || null);
      } catch (error) {
        console.error('Error fetching footer image:', error);
      } finally {
        setLoading(false); // Set loading to false once data is fetched
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    const fetchAddress = async () => {
      try {
        const response = await fetch(`/api/address`);
        const data = await response.json();
        if (data && data.data) {
          setAddress(data.data);
        } else {
          console.error('Invalid response data format:', data);
        }
      } catch (error) {
        console.error('Error fetching banners:', error);
      } finally {
        setLoading(false); // Set loading to false once data is fetched
      }
    };
  
    fetchAddress();
  }, []);

  useEffect(() => {
    const fetchSocialMedia = async () => {
      try {
        const response = await fetch(`/api/social-media`);
        const data = await response.json();
        if (data && data.data) {
          setSocialMedia(data.data);
        } else {
          console.error('Invalid response data format:', data);
        }
      } catch (error) {
        console.error('Error fetching social media:', error);
      } finally {
        setLoading(false); // Set loading to false once data is fetched
      }
    };

    fetchSocialMedia();
  }, []);

  const copyright = (
    <div className={styles.copyright}>
      <span suppressHydrationWarning>{t('copyright', { year: new Date().getFullYear() })}</span>
    </div>
  );

  // Company details stay as real text and links in the bar below the image.
  if (FOOTER_FULL_IMAGE) {
    return (
      <>
      <footer className={styles.footer_full}>
        <img
          src="/images/footer_full.webp"
          alt="Selamat Tahun Baru 2027 - House Kari ala Jepang"
          className={styles.full_image}
        />
        <div className={styles.full_bar}>
          <strong>PT HOUSE AND VOX INDONESIA</strong>
          <p>{address.address}</p>
          <Link href='/privacy-policy'>{t('privacyPolicy')}</Link>
          {socialMedia.length > 0 && (
            <div className={styles.full_social}>
              {socialMedia.map((item, index) => (
                <Link key={index} href={item.link} target='_blank' rel='noopener noreferrer'>
                  <img src={item.image || ''} alt={item.name || 'Social media'} />
                </Link>
              ))}
            </div>
          )}
        </div>
      </footer>
      {copyright}
      </>
    );
  }

  return (
    <>
    <footer className={styles.footer}>
      <div className={styles.identity}>
        {/* <img src='/images/logo.png' alt='House Kari Logo' />  */}
        <Image
          src="/images/logo.png"
          alt='House Kari Logo'
          width={148}
          height={37}
          quality={75}
        />
        <div className={styles.identity_layout}>
          <h1>PT HOUSE AND VOX INDONESIA</h1>
          <p>{address.address}</p>
          <Link href='/privacy-policy'>{t('privacyPolicy')}</Link>
        </div>
      </div>
      <div className={styles.social_footer}>
      {socialMedia.length > 0 ? (
        socialMedia.map((socialmedia, index) => (
          <Link 
            key={index} // Menambahkan key untuk setiap elemen
            href={socialmedia.link} 
            target='_blank' // Menggunakan '_blank' untuk membuka link di tab baru
            rel='noopener noreferrer' // Menambahkan rel untuk keamanan
          >
            <img
              src={socialmedia.image || ''}
              alt={`Social media icon for ${socialmedia.name}`}
              className={styles.socialMediaIcon}
            />
          </Link>
        ))
      ) : (
        <p>No social media links available.</p> // Menampilkan pesan jika tidak ada data
      )}
      </div>
      <div className={styles.img_footer}>
      {themeFooter?.footer ? (
        <img
          src={themeFooter.footer}
          className="img_footer"
          alt="Theme Header"
        />
      ) : (
        // Show the fallback image if the CMS has no footer image
        <img
          src="/images/footer_img_product.png"
          className="img_footer"
          alt="Fallback"
        />
      )}
      </div>
    </footer>
    {copyright}
    </>
  );
};

export default Footer;
