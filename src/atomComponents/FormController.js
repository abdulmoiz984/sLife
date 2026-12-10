import React from 'react';
import { Formik } from 'formik';

const FormController = props => {
  const {
    initialValues,
    validationSchema,
    validateOnChange = true,
    validateOnBlur = true,
    enableReinitialize = false,
    onSubmit,
    children,
    validate,
  } = props;

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={validationSchema}
      validateOnChange={validateOnChange}
      validateOnBlur={validateOnBlur}
      enableReinitialize={enableReinitialize}
      onSubmit={onSubmit}
      validate={validate}>
      {formikProps => {
        const enhancedProps = {
          ...formikProps,
          // Formik validates a blur against the values from the last render.
          // iOS AutoFill (e.g. "Use Strong Password") sets the text and blurs
          // the field in the same tick, before that render, so the blur would
          // validate the old empty value and show a stale "required" error.
          // Waiting one tick lets the new value render first.
          handleBlur: eventOrField => {
            if (typeof eventOrField === 'string') {
              return () =>
                setTimeout(() => formikProps.setFieldTouched(eventOrField, true));
            }
            return formikProps.handleBlur(eventOrField);
          },
          errors: Object.keys(formikProps?.errors).reduce((acc, field) => {
            if (formikProps.touched[field] || formikProps.submitCount > 0) {
              acc[field] = formikProps.errors[field];
            }
            return acc;
          }, {}),
        };

        return <>{children(enhancedProps)}</>;
      }}
    </Formik>
  );
};

export default FormController;
