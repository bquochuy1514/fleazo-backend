import { IsNotEmpty, IsOptional, IsString, Matches } from 'class-validator';

export class PurchaseMembershipDto {
  @IsString({ message: 'Mã gói phải là chuỗi ký tự' })
  @IsNotEmpty({ message: 'Vui lòng chọn một gói thành viên' })
  planKey: string;

  // Mobile app only: where PayOS sends the buyer back after paying or
  // cancelling (the app's own deep link). Restricted to app schemes so this
  // can't be used as an open redirect to arbitrary websites; omitted = web.
  @IsOptional()
  @IsString({ message: 'Địa chỉ quay lại phải là chuỗi ký tự' })
  @Matches(/^(exp|exps|ec402mobile):\/\//, {
    message: 'Địa chỉ quay lại không hợp lệ',
  })
  returnUrl?: string;
}
