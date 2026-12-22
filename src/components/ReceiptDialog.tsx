import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { Download } from '@mui/icons-material';
import { BalanceService } from '../services/balanceService';
import { Balance } from '../types';

interface ReceiptDialogProps {
  balance: Balance | null;
  onClose: () => void;
}

export function ReceiptDialog({ balance, onClose }: ReceiptDialogProps) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const balanceId = balance?.id;

  useEffect(() => {
    if (!balanceId) return;

    let cancelled = false;
    let url: string | null = null;
    setImageUrl(null);
    setError(false);

    BalanceService.getReceipt(balanceId)
      .then((blob) => {
        if (cancelled) return;
        url = URL.createObjectURL(blob);
        setImageUrl(url);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });

    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [balanceId]);

  const extension = balance?.receiptFileName?.split('.').pop() || 'jpg';
  const downloadName = `comprovante-${balance?.balanceDate.split('T')[0]}-${balanceId}.${extension}`;

  return (
    <Dialog open={!!balance} onClose={onClose} maxWidth="md" fullWidth fullScreen={isMobile}>
      <DialogTitle>Comprovante{balance ? ` - ${balance.description}` : ''}</DialogTitle>
      <DialogContent>
        {error ? (
          <Alert severity="error">Erro ao carregar comprovante</Alert>
        ) : (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 200 }}>
            {imageUrl ? (
              <Box component="img" src={imageUrl} alt="Comprovante" sx={{ maxWidth: '100%' }} />
            ) : (
              <CircularProgress />
            )}
          </Box>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose}>Fechar</Button>
        {imageUrl && !error && (
          <Button variant="contained" startIcon={<Download />} href={imageUrl} download={downloadName}>
            Baixar
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}
