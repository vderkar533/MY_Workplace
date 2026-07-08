import { Accordion, AccordionDetails, AccordionSummary, Card, CardContent, Grid, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { FiChevronDown } from 'react-icons/fi';
import { faqApi } from '../../api/services';
import SearchBar from '../../components/SearchBar/SearchBar';
import EmptyState from '../../components/EmptyState/EmptyState';

function KnowledgeBase() {
  const [filters, setFilters] = useState({});
  const [faqs, setFaqs] = useState([]);

  useEffect(() => { faqApi.list(filters).then((res) => setFaqs(res.data || [])).catch(() => setFaqs([])); }, [filters]);

  return (
    <Grid container spacing={2}>
      <Grid size={12}>
        <Card><CardContent>
          <Typography className="section-title" mb={1}>Self-Service Knowledge Base</Typography>
          <Typography variant="body2" color="text.secondary">Search policy answers before creating a ticket.</Typography>
        </CardContent></Card>
      </Grid>
      <Grid size={12}>
        <SearchBar value={filters.search} onChange={(value) => setFilters({ search: value })} placeholder="Search FAQs..." />
      </Grid>
      <Grid size={12}>
        {!faqs.length ? <EmptyState title="No FAQs found" /> : faqs.map((faq) => (
          <Accordion key={faq.FAQID} disableGutters>
            <AccordionSummary expandIcon={<FiChevronDown />}>
              <Typography fontWeight={700}>{faq.Question}</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Typography color="text.secondary" mb={1}>{faq.CategoryName}</Typography>
              <Typography>{faq.Answer}</Typography>
            </AccordionDetails>
          </Accordion>
        ))}
      </Grid>
    </Grid>
  );
}

export default KnowledgeBase;
