import Document, {Html, Head, Main, NextScript} from 'next/document'

class MyDocument extends Document{
    render(){
        return(
            <Html lang="en">
                <Head>
                    <meta name="description" content="NovaCart — modern e-commerce shopping with Next.js"/>
                    <link rel="icon" href="/icon.svg" type="image/svg+xml"/>
                    <link rel="icon" href="/favicon.ico" sizes="any"/>
                    <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png"/>
                    <link rel="manifest" href="/manifest.webmanifest"/>
                    <meta name="application-name" content="NovaCart"/>
                    <meta name="mobile-web-app-capable" content="yes"/>
                    <meta name="apple-mobile-web-app-capable" content="yes"/>
                    <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"/>
                    <meta name="apple-mobile-web-app-title" content="NovaCart"/>
                    <meta name="theme-color" content="#7c3aed" media="(prefers-color-scheme: light)"/>
                    <meta name="theme-color" content="#0d0a16" media="(prefers-color-scheme: dark)"/>
                </Head>
                <body>
                    <Main />
                    <NextScript />
                </body>
            </Html>
        )
    }
}

export default MyDocument