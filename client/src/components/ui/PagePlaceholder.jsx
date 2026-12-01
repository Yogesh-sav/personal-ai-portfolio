const PagePlaceholder = ({ title }) => {
  return (
    <section className="mx-auto max-w-6xl px-6 py-16">
      <h1 className="text-3xl font-semibold text-gray-900">
        {title}
      </h1>
      <p className="mt-3 text-gray-600">
        This page is under development.
      </p>
    </section>
  );
};

export default PagePlaceholder;