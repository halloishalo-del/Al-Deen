// @Web/App.tsx

// 2. Third-Party Libraries
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Outlet } from "react-router-dom";

// 3. Context Providers
import { App_Provider } from "./Context/App";
import { Page_Transition_Provider } from "./Component/UI/Page_Transition/Provider";
import { UI, UI_Provider } from "./Context/UI/Index";

// 4. General Components & Layout
import { ErrorBoundary } from "./Component/Error-Boundary";
import { Layout } from "./Component/UI/Layout/Index";
import Root from "./Page/Root";
import Settings_Page from "./Page/Settings/Index";

// 5. Pages - Quran
import Quran from "./Page/Quran/Index";
import Surah from "./Page/Quran/Surah/Index";
import JuzIndex from "./Page/Quran/Juz";
import HizbIndex from "./Page/Quran/Hizb";
import Ayah from "./Page/Quran/Surah/Ayah/Index";
import Kalimah from "./Page/Quran/Surah/Ayah/Kalima/Index";
import QuranPage from "./Page/Quran/Safhah";

// 6. Pages - Hadith
import Hadith from "./Page/Hadith/Index";
import Collection from "./Page/Hadith/Collection";
import Chapter from "./Page/Hadith/Chapter";
import Narration from "./Page/Hadith/Narration";

// 7. Pages - Aid & Ummah & AI
import Aid_Root from "./Page/More/Root";
import Prayer_Times from "./Page/More/Prayer-Times";
import Qibla from "./Page/More/Qibla";
import Hijri_Calendar from "./Page/More/Hijri-Calendar";
import Masjid_Finder from "./Page/More/Masjid-Finder";
import Aid_Tasbih_Counter from "./Page/More/Tasbih-Counter";
import AI from "./Page/AI/Index";

// 8. Pages - Ilm
import Ilm_Root from "./Page/Ilm/Root";

import Ilm_Language_Root from "./Page/Ilm/Language/Root";
import Ilm_Language_Index from "./Page/Ilm/Language/Index";

import Ilm_Dictionary_Root from "./Page/Ilm/Language/Dictionary/Root";
import Ilm_Dictionary_Category from "./Page/Ilm/Language/Dictionary/Category";
import Ilm_Dictionary_Subcategory from "./Page/Ilm/Language/Dictionary/Subcategory";
import Ilm_Dictionary_Word from "./Page/Ilm/Language/Dictionary/Word";
import Ilm_Dictionary_Detail from "./Page/Ilm/Language/Dictionary/Detail";

import Ilm_Lesson_Index from "./Page/Ilm/Language/Lesson/Index";
import Ilm_Lesson_Level from "./Page/Ilm/Language/Lesson/Level";

import Ilm_Islam_Root from "./Page/Ilm/Islam/Root";
import Ilm_Islam_Level from "./Page/Ilm/Islam/Level";
import Ilm_Lesson from "./Page/Ilm/Lesson";

// 9. General & Admin Pages
import Feedback from "./Page/Feedback";
import Sign_In_Page from "./Page/Auth/Sign-In";
import Sign_Up from "./Page/Auth/Sign-Up";
import Forgot_Password from "./Page/Auth/Forgot-Password";
import Search_Results from "./Page/Search";
import Not_Found from "./Page/404";

// 10. Query Client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: Infinity,
      gcTime: 60 * 60 * 1000,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      refetchOnMount: false,
    },
  },
});

// 11. Route Layout
const RouteLayout = () => (
  <UI>
    <Outlet />
  </UI>
);

// 12. Application
const App = () => (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <UI_Provider>
          <App_Provider>
            <Page_Transition_Provider>
              <Routes>
                {/* Home */}
                <Route path="/" element={<Root />} />

                {/* Settings */}
                <Route path="/Settings" element={<Settings_Page />} />
                <Route path="/Settings/:category" element={<Settings_Page />} />
                <Route
                  path="/Settings/:category/:subcategory"
                  element={<Settings_Page />}
                />
                <Route
                  path="/Settings/:category/:subcategory/:element"
                  element={<Settings_Page />}
                />

                {/* Quran */}
                <Route path="/Quran" element={<Quran />} />
                <Route path="/Quran/Surah/:id" element={<Surah />} />
                <Route
                  path="/Quran/Surah/:id/Ayah/:verseId"
                  element={<Ayah />}
                />
                <Route
                  path="/Quran/Surah/:id/Ayah/:verseId/Kalima/:kalimaId"
                  element={<Kalimah />}
                />
                <Route path="/Quran/Juz/:id" element={<JuzIndex />} />
                <Route path="/Quran/Hizb/:id" element={<HizbIndex />} />
                <Route path="/Quran/Page/:id" element={<QuranPage />} />

                {/* Ilm */}
                <Route path="/Ilm" element={<Ilm_Root />} />

                {/* Ilm - Language */}
                <Route
                  path="/Ilm/Language"
                  element={<Ilm_Language_Root />}
                />
                <Route
                  path="/Ilm/Language/:Lang_Name"
                  element={<Ilm_Language_Index />}
                />

                {/* Ilm - Dictionary */}
                <Route
                  path="/Ilm/Language/:Lang_Name/Dictionary"
                  element={<Ilm_Dictionary_Root />}
                />
                <Route
                  path="/Ilm/Language/:Lang_Name/Dictionary/Vocabulary"
                  element={<Ilm_Dictionary_Category />}
                />
                <Route
                  path="/Ilm/Language/:Lang_Name/Dictionary/Vocabulary/:Category_ID"
                  element={<Ilm_Dictionary_Subcategory />}
                />
                <Route
                  path="/Ilm/Language/:Lang_Name/Dictionary/Vocabulary/:Category_ID/:Subcategory_ID"
                  element={<Ilm_Dictionary_Word />}
                />
                <Route
                  path="/Ilm/Language/:Lang_Name/Dictionary/Vocabulary/:Category_ID/:Subcategory_ID/:Word_ID"
                  element={<Ilm_Dictionary_Detail />}
                />

                {/* Ilm - Language Lessons */}
                <Route
                  path="/Ilm/Language/:Lang_Name/Lesson"
                  element={<Ilm_Lesson_Index />}
                />
                <Route
                  path="/Ilm/Language/:Lang_Name/Lesson/:Level_Id"
                  element={<Ilm_Lesson_Level />}
                />
                <Route
                  path="/Ilm/Language/:Lang_Name/Lesson/:Level_Id/:Lesson_Slug"
                  element={<Ilm_Lesson />}
                />

                {/* Ilm - Islam */}
                <Route
                  path="/Ilm/Islam"
                  element={<Ilm_Islam_Root />}
                />
                <Route
                  path="/Ilm/Islam/:Level_Id"
                  element={<Ilm_Islam_Level />}
                />
                <Route
                  path="/Ilm/Islam/:Level_Id/:Lesson_Slug"
                  element={<Ilm_Lesson />}
                />

                {/* Hadith */}
                <Route path="/Hadith" element={<Hadith />} />
                <Route
                  path="/Hadith/:Collection"
                  element={<Collection />}
                />
                <Route
                  path="/Hadith/:Collection/:Chapter"
                  element={<Chapter />}
                />
                <Route
                  path="/Hadith/:Collection/:Chapter/:HadithId"
                  element={<Narration />}
                />

                {/* Aid & Ummah & AI */}
                <Route path="/More" element={<Aid_Root />} />
                <Route
                  path="/Tasbih-Counter"
                  element={<Aid_Tasbih_Counter />}
                />
                <Route path="/Prayers" element={<Prayer_Times />} />
                <Route path="/Qibla" element={<Qibla />} />
                <Route
                  path="/Hijri-Calendar"
                  element={<Hijri_Calendar />}
                />
                <Route
                  path="/Masjid-Finder"
                  element={<Masjid_Finder />}
                />
                <Route path="/AI" element={<AI />} />

                {/* General */}
                <Route path="/Feedback" element={<Feedback />} />
                <Route path="/Sign-In" element={<Sign_In_Page />} />
                <Route path="/Sign-Up" element={<Sign_Up />} />
                <Route
                  path="/Forgot-Password"
                  element={<Forgot_Password />}
                />
                <Route path="/Search" element={<Search_Results />} />

                {/* 404 */}
                <Route path="*" element={<Not_Found />} />
              </Routes>
            </Page_Transition_Provider>
          </App_Provider>
        </UI_Provider>
      </BrowserRouter>
    </QueryClientProvider>
  </ErrorBoundary>
);

export default App;
