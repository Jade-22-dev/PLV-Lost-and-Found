interface SaveInfoCheckBoxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
}

const RememberCheckedBox = ({
  checked,
  onChange,
}: SaveInfoCheckBoxProps) => {
  return (
    <>
      <input
        id="remember"
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />

      <label htmlFor="remember" className="text-sm text-gray-600">
        Remember me
      </label>
    </>
  );
};

export default RememberCheckedBox;
