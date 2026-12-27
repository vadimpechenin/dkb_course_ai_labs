import { Alert, AlertTitle, Button, Box } from "@mui/material";

interface ErrorMessageProps {
  message: string;
  title?: string;
  onRetry?: () => void;
}

export default function ErrorMessage({
  message,
  title = "Не удалось загрузить данные",
  onRetry,
}: ErrorMessageProps) {
  return (
    <Alert
      severity="error"
      action={
        onRetry ? (
          <Button color="inherit" size="small" onClick={onRetry}>
            Повторить
          </Button>
        ) : undefined
      }
    >
      <AlertTitle>{title}</AlertTitle>
      <Box>{message}</Box>
    </Alert>
  );
}
