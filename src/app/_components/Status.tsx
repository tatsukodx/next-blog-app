import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSpinner,
  faTriangleExclamation,
} from "@fortawesome/free-solid-svg-icons";

export const Loading: React.FC = () => (
  <div className="py-4 text-mute" role="status">
    <FontAwesomeIcon icon={faSpinner} className="mr-1 animate-spin" />
    Loading...
  </div>
);

export const ErrorMessage: React.FC<{ message: string | null }> = ({
  message,
}) =>
  message ? (
    <div
      role="alert"
      className="rounded-md border border-red-400/40 bg-red-400/10 px-3 py-2 text-sm text-red-300"
    >
      <FontAwesomeIcon icon={faTriangleExclamation} className="mr-1.5" />
      {message}
    </div>
  ) : null;
