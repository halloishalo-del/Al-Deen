import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Layout } from "@Web/Component/UI/Layout/Index";
import { Home, Search } from "lucide-react";
import { Use_Translation } from "@/Hook/Use-Translation";
import { Button } from "@Web/Component/UI/Button/Index";

const Not_Found = () => {
  const Location_Data = useLocation();
  const { t } = Use_Translation();

  useEffect(() => {
    console.error("404 error: User attempted to access non-existent route:", Location_Data.pathname);
  }, [Location_Data.pathname]);

  return (
    <Layout>
      <div className="min-h-[calc(100dvh-4rem)] w-full flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center">
          <span className="block text-4xl font-bold text-primary mb-6">404</span>

          <h1 className="text-2xl font-bold mb-2">Page Not Found</h1>
          <p className="text-muted-foreground mb-8">
            The page you're looking for doesn't exist or has been moved.
          </p>

          <div className="space-y-3">
            <Button
              Navigate_To="/"
              Icon={<Home className="h-4 w-4" />}
              Label={t.nav.home}
              Class_Name_String="w-full"
            />

            <Button
              Navigate_To="/Search"
              Icon={<Search className="h-4 w-4" />}
              Label={t.nav.Search_Query}
              Class_Name_String="w-full"
            />
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Not_Found;