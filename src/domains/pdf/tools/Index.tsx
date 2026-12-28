import ClientGrid from "@/domains/pdf/components/ClientGrid";
import { CategorySearch } from "@/components/CategorySearch";
import { LIVE_PDF_TOOLS, SEARCH_REGISTRY } from "@/domains/pdf/registry/tools";

const LIVE_PDF_COUNT = LIVE_PDF_TOOLS.length;

const Index = () => {
  return (
    <main>
      {/* Hero */}
      <section className="pt-12 pb-8 sm:pt-16 sm:pb-10">
        <div className="racira-page-container">
          <h1 className="text-3xl sm:text-[42px] font-extrabold mb-3 leading-tight">
            {LIVE_PDF_COUNT} Free PDF Tools —{" "}
            <span className="hero-gradient-text">Split, Convert & Edit</span>
          </h1>
          <p className="text-base text-muted-foreground mb-6">
            Split pages, convert PDFs, and edit documents in your browser without signing up.
          </p>
          <CategorySearch
            categorySlug="pdf"
            placeholder={`Search ${LIVE_PDF_COUNT} PDF tools...`}
            registry={SEARCH_REGISTRY}
          />
        </div>
      </section>

      {/* Tool Grid by Subcategory */}
      <ClientGrid />
    </main>
  );
};

export default Index;
