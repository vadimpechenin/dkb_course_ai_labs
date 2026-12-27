import { Box, Typography } from "@mui/material";

export default function Footer() {
  return (
    <Box
      component="footer"
      sx={{
        mt: "auto",
        py: 2,
        px: 3,
        borderTop: 1,
        borderColor: "divider",
        color: "text.secondary",
      }}
    >
      <Typography variant="caption">
        Интеллектуальная система выбора средств измерений — учебный лабораторный
        проект
      </Typography>
    </Box>
  );
}
