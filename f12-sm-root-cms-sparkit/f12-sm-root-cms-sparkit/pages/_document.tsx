import { Html, Head, Main, NextScript } from "next/document";

export default function Document() {
  return (
    <Html lang="en">
      <Head>
        <title>AMSERP · Spark-It SM</title>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://amserp2-user-cms.vercel.app" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://amserp2-utl-cms.vercel.app" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://amserp2-backend.vercel.app" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://amserp2-user-cms.vercel.app" />
        <link rel="dns-prefetch" href="https://amserp2-utl-cms.vercel.app" />
        <link rel="dns-prefetch" href="https://amserp2-backend.vercel.app" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Noto+Sans+Malayalam:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap"
          rel="stylesheet"
        />
        <link rel="icon" href="/images/fav.png" sizes="any" />
      </Head>
      <body className="emerald-glass-theme">
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem('amserp_theme')==='dark'){document.documentElement.classList.add('dark');}}catch(e){}`,
          }}
        />
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
