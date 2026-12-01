export const validateRequest = (schema, source = 'body') => {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: result.error.issues.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message,
        })),
      });
    }

    if (source === 'body') {
      req.body = result.data;
    } else if (source === 'query') {
      res.locals.validatedQuery = result.data;
    } else if (source === 'params') {
      res.locals.validatedParams = result.data;
    }

    next();
  };
};