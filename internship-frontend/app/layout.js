import './globals.css';
import { Providers } from './providers';
import Navbar from '../components/Navbar';
import '@mantine/core/styles.css'; // ✅ Mantine global styles

export const metadata = {
  title: 'Internship Application System',
  description: 'Manage internship applications and interviews',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <Navbar />
          <main className="container mx-auto px-4 py-6">{children}</main>
        </Providers>
      </body>
    </html>
  );
}
