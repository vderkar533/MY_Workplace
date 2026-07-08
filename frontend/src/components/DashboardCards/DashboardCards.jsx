import { Card, CardContent, Grid, Stack, Typography } from '@mui/material';
import { compactNumber } from '../../utils/formatters';
import styles from './DashboardCards.module.css';

function DashboardCards({ cards = [] }) {
  return (
    <Grid container spacing={2}>
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <Grid size={{ xs: 12, sm: 6, md: 3 }} key={card.label}>
            <Card className={styles.card}>
              <CardContent>
                <Stack direction="row" alignItems="center" justifyContent="space-between">
                  <div>
                    <Typography variant="body2" color="text.secondary">{card.label}</Typography>
                    <Typography variant="h4" fontWeight={800}>{compactNumber(card.value)}</Typography>
                  </div>
                  {Icon && <span className={styles.icon}><Icon /></span>}
                </Stack>
                {card.helper && <Typography mt={1} variant="caption" color="text.secondary">{card.helper}</Typography>}
              </CardContent>
            </Card>
          </Grid>
        );
      })}
    </Grid>
  );
}

export default DashboardCards;
