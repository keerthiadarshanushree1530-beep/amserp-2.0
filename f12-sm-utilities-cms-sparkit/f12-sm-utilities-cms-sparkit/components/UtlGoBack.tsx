import { Button, Tooltip } from "@mui/material";
import { useRouter } from "next/router";
import { EditNoteOutlined } from "@mui/icons-material";
import KeyboardDoubleArrowLeftIcon from "@mui/icons-material/KeyboardDoubleArrowLeft";

interface GoBackProps {
  title: string;
  url?: any;
  handleEdit: () => void;
}

export default function UtlGoBack({ title, handleEdit, url }: GoBackProps) {
  const router = useRouter();
  const goBack = () => {
    {
      url ? router.replace(url) : router.back();
    }
  };

  return (
    <>
      <div className="flex justify-between items-start border-b border-[var(--divider-subtle)] pb-2 mb-4">
        <div className="flex flex-col justify-end">
          <p className="text-[22px] font-bold mb-1" style={{ color: "var(--app-text)" }}>{title}</p>
          <p
            onClick={goBack}
            className="text-[12px] font-semibold rounded-md cursor-pointer underline"
            style={{ color: "var(--primary-color)" }}
          >
            <KeyboardDoubleArrowLeftIcon onClick={goBack} />
            Go Back
          </p>
        </div>
        {handleEdit && (
          <Tooltip arrow title="Edit">
            <EditNoteOutlined
              onClick={handleEdit}
              sx={{ color: "var(--primary-color)" }}
              className="!bg-none cursor-pointer !w-[35px] !h-[35px]"
            />
          </Tooltip>
        )}
      </div>
      {/* <div className="!border-[#0e2e4c23] border-b-[.5px] rounded-md my-2"></div> */}
    </>
  );
}
