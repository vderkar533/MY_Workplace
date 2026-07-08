import { Button, Card, CardContent, Grid, Stack, TextField, Typography } from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import { masterApi, ticketApi, faqApi } from '../../../api/services';
import AttachmentUploader from '../../../components/AttachmentUploader/AttachmentUploader';
import CategoryDropdown from '../../../components/CategoryDropdown/CategoryDropdown';
import SubCategoryDropdown from '../../../components/SubCategoryDropdown/SubCategoryDropdown';
import EmployeeInfoCard from '../../../components/EmployeeInfoCard/EmployeeInfoCard';
import PriorityBadge from '../../../components/PriorityBadge/PriorityBadge';
import { useAuth } from '../../../context/AuthContext';
import { brdCategories, brdSubCategories } from '../../../constants/brdData';

function CreateTicket() {
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm();
  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [suggestedFaqs, setSuggestedFaqs] = useState([]);
  const [files, setFiles] = useState([]);
  const { user } = useAuth();
  const navigate = useNavigate();
  const categoryId = watch('categoryId');
  const subCategoryId = watch('subCategoryId');
  const selectedSub = useMemo(() => subCategories.find((item) => String(item.SubCategoryID) === String(subCategoryId)), [subCategories, subCategoryId]);

  useEffect(() => {
    masterApi.categories().then((res) => setCategories(res.data?.length ? res.data : brdCategories)).catch(() => setCategories(brdCategories));
  }, []);
  useEffect(() => {
    setValue('subCategoryId', '');
    if (categoryId) {
      const fallback = brdSubCategories.filter((item) => String(item.CategoryID) === String(categoryId));
      masterApi.subCategories(categoryId).then((res) => setSubCategories(res.data?.length ? res.data : fallback)).catch(() => setSubCategories(fallback));
    }
  }, [categoryId, setValue]);

  useEffect(() => {
    if (categoryId) {
      faqApi.list({ categoryId }).then((res) => {
        setSuggestedFaqs(res.data || []);
      }).catch(() => setSuggestedFaqs([]));
    } else {
      setSuggestedFaqs([]);
    }
  }, [categoryId]);

  const onSubmit = async (values) => {
    try {
      const response = await ticketApi.create(values);
      if (files && files.length > 0) {
        for (const file of files) {
          const formData = new FormData();
          formData.append('file', file);
          await ticketApi.upload(response.data.TicketID, formData);
        }
      }
      toast.success(`Ticket ${response.data.TicketNumber} created`);
      navigate('/tickets/my');
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <Stack spacing={2}>
      <EmployeeInfoCard employee={user} />
      <Card>
  <CardContent>
    <Typography className="section-title" mb={2}>
      Ticket Details
    </Typography>
    <br></br>

    <form onSubmit={handleSubmit(onSubmit)}>
      <Stack spacing={3}>

        <div >
          <CategoryDropdown
            categories={categories}
            value={categoryId}
            onChange={(v) => setValue("categoryId", v)}
            error={Boolean(errors.categoryId)}
            helperText={errors.categoryId && "Category is required"}
            
          />
          <input
            type="hidden"
            {...register("categoryId", { required: true })}
          />
        </div>

        <div>
          <SubCategoryDropdown
            subCategories={subCategories}
            value={subCategoryId}
            onChange={(v) => setValue("subCategoryId", v)}
            error={Boolean(errors.subCategoryId)}
            helperText={errors.subCategoryId && "Sub category is required"}
          />
          <input
            type="hidden"
            {...register("subCategoryId", { required: true })}
          />
        </div>

        {selectedSub && (
          <Stack direction="row" spacing={1} alignItems="center">
            <Typography variant="body2" color="text.secondary">
              Auto priority:
            </Typography>

            <PriorityBadge priority={selectedSub.PriorityName} />

            <Typography variant="body2" color="text.secondary">
              Response SLA {selectedSub.ResponseSLAHours}h · Resolution SLA{" "}
              {selectedSub.ResolutionSLAHours}h
            </Typography>
          </Stack>
        )}

        {suggestedFaqs.length > 0 && (
          <Card variant="outlined" sx={{ borderColor: 'primary.light', bgcolor: '#f0f9ff', p: 2 }}>
            <Typography variant="subtitle1" fontWeight={700} color="primary" mb={1}>
              Suggested Solutions (Knowledge Base)
            </Typography>
            <Typography variant="body2" color="text.secondary" mb={2}>
              Please check these articles before submitting your ticket; they might resolve your issue immediately:
            </Typography>
            <Stack spacing={1.5}>
              {suggestedFaqs.map((faq) => (
                <div key={faq.FAQID} style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' }}>
                  <Typography fontWeight={600} variant="body2">{faq.Question}</Typography>
                  <Typography variant="caption" display="block" color="text.secondary" sx={{ whiteSpace: 'pre-line', mt: 0.5 }}>
                    {faq.Answer}
                  </Typography>
                </div>
              ))}
            </Stack>
          </Card>
        )}

        <TextField
          fullWidth
          label="Subject"
          {...register("subject", {
            required: true,
            minLength: 3,
          })}
          error={Boolean(errors.subject)}
        />

        <TextField
          fullWidth
          multiline
          minRows={5}
          label="Description"
          {...register("description")}
        />

        <AttachmentUploader
          files={files}
          onChange={setFiles}
        />

        <Button
          type="submit"
          variant="contained"
          sx={{ alignSelf: "flex-start" }}
        >
          Submit Ticket
        </Button>

      </Stack>
    </form>
  </CardContent>
</Card>
    </Stack>
  );
}

export default CreateTicket;
