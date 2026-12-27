import { AppBar, Box, Toolbar, Typography } from "@mui/material";
import PrecisionManufacturingIcon from "@mui/icons-material/PrecisionManufacturing";

export default function Header() {
  return (
    <AppBar position="fixed" sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}>
      <Toolbar>
        <PrecisionManufacturingIcon sx={{ mr: 1.5 }} />
        <Box sx={{ flexGrow: 1 }}>
          <Typography variant="h6" noWrap>
            Интеллектуальная система выбора средств измерений
          </Typography>
        </Box>
      </Toolbar>
    </AppBar>
  );
}
